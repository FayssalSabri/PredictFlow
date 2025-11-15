// lib/reportService.ts - Version corrigée
import { supabase } from './supabase'

export interface ReportConfig {
  type: 'daily' | 'weekly' | 'monthly' | 'custom'
  startDate: string
  endDate: string
  equipmentIds?: string[]
  includePredictions: boolean
  includeAlerts: boolean
  includeMaintenance: boolean
  format: 'pdf' | 'excel' | 'json'
}

export interface ReportData {
  summary: ReportSummary
  equipmentStats: EquipmentStat[]
  predictions: PredictionStat[]
  alerts: AlertStat[]
  maintenance: MaintenanceStat[]
  recommendations: string[]
}

export interface ReportSummary {
  totalEquipment: number
  operationalEquipment: number
  criticalAlerts: number
  predictionsGenerated: number
  maintenanceCompleted: number
  overallHealth: number
  period: string
}

export interface EquipmentStat {
  id: string
  name: string
  type: string
  healthScore: number
  status: string
  alertsCount: number
  lastMaintenance: string
}

export interface PredictionStat {
  equipmentName: string
  failureProbability: number
  predictedTime: string
  confidence: number
  alertLevel: string
}

export interface AlertStat {
  equipmentName: string
  type: string
  level: string
  message: string
  timestamp: string
  resolved: boolean
}

export interface MaintenanceStat {
  equipmentName: string
  type: string
  description: string
  performedAt: string
  duration: number
  cost: number
}

export class ReportService {
  // Générer les données du rapport
  static async generateReportData(config: ReportConfig): Promise<ReportData> {
    try {
      const [
        summary,
        equipmentStats,
        predictions,
        alerts,
        maintenance
      ] = await Promise.all([
        this.getSummaryData(config),
        this.getEquipmentStats(config),
        config.includePredictions ? this.getPredictionStats(config) : Promise.resolve([]),
        config.includeAlerts ? this.getAlertStats(config) : Promise.resolve([]),
        config.includeMaintenance ? this.getMaintenanceStats(config) : Promise.resolve([])
      ])

      const recommendations = this.generateRecommendations(summary, equipmentStats)

      return {
        summary,
        equipmentStats,
        predictions,
        alerts,
        maintenance,
        recommendations
      }
    } catch (error) {
      console.error('❌ Erreur génération rapport:', error)
      throw error
    }
  }

  private static async getSummaryData(config: ReportConfig): Promise<ReportSummary> {
    let equipmentQuery = supabase
      .from('equipment')
      .select('*', { count: 'exact', head: true })

    if (config.equipmentIds?.length) {
      equipmentQuery = equipmentQuery.in('id', config.equipmentIds)
    }

    const { count: totalEquipment } = await equipmentQuery
    const { count: operationalEquipment } = await supabase
      .from('equipment')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'operational')

    const { count: criticalAlerts } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('type', 'alert')
      .gte('created_at', config.startDate)
      .lte('created_at', config.endDate)

    const { count: predictionsGenerated } = await supabase
      .from('predictions')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', config.startDate)
      .lte('created_at', config.endDate)

    const { count: maintenanceCompleted } = await supabase
      .from('maintenance_logs')
      .select('*', { count: 'exact', head: true })
      .gte('performed_at', config.startDate)
      .lte('performed_at', config.endDate)

    const healthScore = await this.calculateOverallHealthScore()

    return {
      totalEquipment: totalEquipment || 0,
      operationalEquipment: operationalEquipment || 0,
      criticalAlerts: criticalAlerts || 0,
      predictionsGenerated: predictionsGenerated || 0,
      maintenanceCompleted: maintenanceCompleted || 0,
      overallHealth: healthScore,
      period: this.getPeriodLabel(config)
    }
  }

  private static async getEquipmentStats(config: ReportConfig): Promise<EquipmentStat[]> {
    let query = supabase
      .from('equipment')
      .select(`
        *,
        sensor_data (timestamp, temperature, vibration, pressure),
        maintenance_logs (performed_at),
        notifications (type, created_at)
      `)

    if (config.equipmentIds?.length) {
      query = query.in('id', config.equipmentIds)
    }

    const { data: equipment, error } = await query

    if (error || !equipment) return []

    return equipment.map(eq => ({
      id: eq.id,
      name: eq.name,
      type: eq.type,
      healthScore: this.calculateEquipmentHealth(eq),
      status: eq.status,
      alertsCount: eq.notifications?.filter((n: any) => 
        new Date(n.created_at) >= new Date(config.startDate) &&
        new Date(n.created_at) <= new Date(config.endDate)
      ).length || 0,
      lastMaintenance: eq.maintenance_logs?.[0]?.performed_at || 'Jamais'
    }))
  }

  private static async getPredictionStats(config: ReportConfig): Promise<PredictionStat[]> {
    const { data: predictions, error } = await supabase
      .from('predictions')
      .select(`
        *,
        equipment (name)
      `)
      .gte('created_at', config.startDate)
      .lte('created_at', config.endDate)
      .order('created_at', { ascending: false })

    if (error || !predictions) return []

    return predictions.map(pred => ({
      equipmentName: pred.equipment?.name || 'N/A',
      failureProbability: pred.failure_probability,
      predictedTime: pred.predicted_failure_time,
      confidence: pred.confidence,
      alertLevel: pred.alert_level
    }))
  }

  private static async getAlertStats(config: ReportConfig): Promise<AlertStat[]> {
    const { data: alerts, error } = await supabase
      .from('notifications')
      .select(`
        *,
        equipment (name)
      `)
      .gte('created_at', config.startDate)
      .lte('created_at', config.endDate)
      .order('created_at', { ascending: false })

    if (error || !alerts) return []

    return alerts.map(alert => ({
      equipmentName: alert.equipment?.name || 'N/A',
      type: alert.type,
      level: alert.priority >= 4 ? 'critical' : 'warning',
      message: alert.message,
      timestamp: alert.created_at,
      resolved: alert.read
    }))
  }

  private static async getMaintenanceStats(config: ReportConfig): Promise<MaintenanceStat[]> {
    const { data: maintenance, error } = await supabase
      .from('maintenance_logs')
      .select(`
        *,
        equipment (name)
      `)
      .gte('performed_at', config.startDate)
      .lte('performed_at', config.endDate)
      .order('performed_at', { ascending: false })

    if (error || !maintenance) return []

    return maintenance.map(maint => ({
      equipmentName: maint.equipment?.name || 'N/A',
      type: maint.maintenance_type,
      description: maint.description,
      performedAt: maint.performed_at,
      duration: maint.duration_minutes || 0,
      cost: maint.cost || 0
    }))
  }

  private static async calculateOverallHealthScore(): Promise<number> {
    const { data: equipment } = await supabase
      .from('equipment')
      .select('id, status')

    if (!equipment) return 0

    const operationalCount = equipment.filter(eq => eq.status === 'operational').length
    return Math.round((operationalCount / equipment.length) * 100)
  }

  private static calculateEquipmentHealth(equipment: any): number {
    const baseScore = equipment.status === 'operational' ? 90 : 
                     equipment.status === 'maintenance' ? 70 : 40
    
    const recentAlerts = equipment.notifications?.filter((n: any) => 
      new Date(n.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    ).length || 0

    return Math.max(0, baseScore - (recentAlerts * 10))
  }

  private static generateRecommendations(summary: ReportSummary, equipmentStats: EquipmentStat[]): string[] {
    const recommendations: string[] = []

    if (summary.overallHealth < 70) {
      recommendations.push('Planifier une maintenance préventive globale')
    }

    if (summary.criticalAlerts > 5) {
      recommendations.push('Réviser les seuils d\'alerte pour réduire les faux positifs')
    }

    const criticalEquipment = equipmentStats.filter(eq => eq.healthScore < 50)
    if (criticalEquipment.length > 0) {
      recommendations.push(`Inspection prioritaire pour ${criticalEquipment.length} équipements critiques`)
    }

    const needsMaintenance = equipmentStats.filter(eq => eq.lastMaintenance === 'Jamais' || 
      new Date(eq.lastMaintenance) < new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    )
    if (needsMaintenance.length > 0) {
      recommendations.push(`Programmer maintenance pour ${needsMaintenance.length} équipements`)
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ Situation stable - Maintenir la surveillance actuelle')
    }

    return recommendations
  }

  private static getPeriodLabel(config: ReportConfig): string {
    const start = new Date(config.startDate).toLocaleDateString('fr-FR')
    const end = new Date(config.endDate).toLocaleDateString('fr-FR')
    
    switch (config.type) {
      case 'daily':
        return `Journalier - ${start}`
      case 'weekly':
        return `Hebdomadaire - Du ${start} au ${end}`
      case 'monthly':
        return `Mensuel - ${new Date(config.startDate).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`
      default:
        return `Personnalisé - Du ${start} au ${end}`
    }
  }

  // Exporter en PDF avec jsPDF - Version corrigée
  static async exportToPDF(reportData: ReportData, config: ReportConfig): Promise<Blob> {
    try {
      // Import dynamique de jsPDF
      const { jsPDF } = await import('jspdf')
      
      const doc = new jsPDF()
      const pageWidth = doc.internal.pageSize.getWidth()
      let yPosition = 20

      // En-tête
      doc.setFontSize(20)
      doc.setTextColor(40, 40, 40) // Version corrigée avec RGB
      doc.text('RAPPORT PREDICTFLOW', pageWidth / 2, yPosition, { align: 'center' })
      yPosition += 10

      doc.setFontSize(12)
      doc.setTextColor(100, 100, 100) // Version corrigée avec RGB
      doc.text(`Période: ${reportData.summary.period}`, pageWidth / 2, yPosition, { align: 'center' })
      yPosition += 6
      doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')}`, pageWidth / 2, yPosition, { align: 'center' })
      yPosition += 20

      // Ligne séparatrice
      doc.setDrawColor(200, 200, 200)
      doc.line(20, yPosition, pageWidth - 20, yPosition)
      yPosition += 15

      // Résumé
      this.addSectionTitle(doc, 'RÉSUMÉ', 20, yPosition)
      yPosition += 12

      const summaryItems = [
        { label: 'Équipements totaux', value: reportData.summary.totalEquipment.toString() },
        { label: 'Équipements opérationnels', value: reportData.summary.operationalEquipment.toString() },
        { label: 'Santé globale', value: `${reportData.summary.overallHealth}%` },
        { label: 'Alertes critiques', value: reportData.summary.criticalAlerts.toString() },
        { label: 'Prédictions générées', value: reportData.summary.predictionsGenerated.toString() },
        { label: 'Maintenances effectuées', value: reportData.summary.maintenanceCompleted.toString() }
      ]

      summaryItems.forEach(item => {
        if (yPosition > 270) {
          doc.addPage()
          yPosition = 20
        }
        
        doc.setFontSize(10)
        doc.setTextColor(75, 85, 99) // gray-600
        doc.text(`${item.label}:`, 25, yPosition)
        
        doc.setFontSize(10)
        doc.setTextColor(31, 41, 55) // gray-900
        doc.text(item.value, 80, yPosition)
        
        yPosition += 8
      })

      yPosition += 10

      // Recommandations
      if (reportData.recommendations.length > 0) {
        if (yPosition > 240) {
          doc.addPage()
          yPosition = 20
        }

        this.addSectionTitle(doc, 'RECOMMANDATIONS', 20, yPosition)
        yPosition += 12

        doc.setFontSize(10)
        reportData.recommendations.forEach(rec => {
          if (yPosition > 270) {
            doc.addPage()
            yPosition = 20
          }
          
          doc.setTextColor(31, 41, 55)
          doc.text('•', 25, yPosition)
          doc.text(rec, 32, yPosition)
          
          yPosition += 8
        })
        yPosition += 10
      }

      // Équipements
      if (yPosition > 220) {
        doc.addPage()
        yPosition = 20
      }

      this.addSectionTitle(doc, `ÉQUIPEMENTS (${reportData.equipmentStats.length})`, 20, yPosition)
      yPosition += 12

      // En-têtes du tableau
      doc.setFontSize(9)
      doc.setTextColor(255, 255, 255)
      doc.setFillColor(59, 130, 246) // blue-500
      doc.rect(20, yPosition, pageWidth - 40, 8, 'F')
      
      doc.text('Nom', 22, yPosition + 5)
      doc.text('Type', 70, yPosition + 5)
      doc.text('Santé', 110, yPosition + 5)
      doc.text('Statut', 140, yPosition + 5)
      doc.text('Alertes', 170, yPosition + 5)
      
      yPosition += 12

      // Données des équipements
      doc.setFontSize(8)
      reportData.equipmentStats.slice(0, 15).forEach((eq, index) => {
        if (yPosition > 270) {
          doc.addPage()
          yPosition = 20
          // Répéter les en-têtes
          doc.setFontSize(9)
          doc.setTextColor(255, 255, 255)
          doc.setFillColor(59, 130, 246)
          doc.rect(20, yPosition, pageWidth - 40, 8, 'F')
          doc.text('Nom', 22, yPosition + 5)
          doc.text('Type', 70, yPosition + 5)
          doc.text('Santé', 110, yPosition + 5)
          doc.text('Statut', 140, yPosition + 5)
          doc.text('Alertes', 170, yPosition + 5)
          yPosition += 12
        }

        // Alternance de couleurs de fond
        if (index % 2 === 0) {
          doc.setFillColor(249, 250, 251)
          doc.rect(20, yPosition - 4, pageWidth - 40, 8, 'F')
        }

        doc.setTextColor(31, 41, 55)
        doc.text(this.truncateText(eq.name, 20), 22, yPosition)
        doc.text(this.truncateText(eq.type, 15), 70, yPosition)
        
        // Score de santé coloré
        const healthColor = eq.healthScore >= 80 ? [34, 197, 94] : 
                           eq.healthScore >= 60 ? [234, 179, 8] : 
                           [239, 68, 68]
        doc.setTextColor(healthColor[0], healthColor[1], healthColor[2])
        doc.text(`${eq.healthScore}%`, 110, yPosition)
        
        doc.setTextColor(31, 41, 55)
        doc.text(this.truncateText(eq.status, 12), 140, yPosition)
        doc.text(eq.alertsCount.toString(), 170, yPosition)
        
        yPosition += 8
      })

      if (reportData.equipmentStats.length > 15) {
        if (yPosition > 270) {
          doc.addPage()
          yPosition = 20
        }
        doc.setFontSize(9)
        doc.setTextColor(100, 100, 100)
        doc.text(`... et ${reportData.equipmentStats.length - 15} autres équipements`, 20, yPosition)
      }

      // Pied de page sur chaque page
      const totalPages = doc.getNumberOfPages()
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i)
        doc.setFontSize(8)
        doc.setTextColor(100, 100, 100)
        doc.text(`Page ${i} sur ${totalPages} - PredictFlow - ${new Date().toLocaleDateString('fr-FR')}`, 
                pageWidth / 2, 285, { align: 'center' })
      }

      return doc.output('blob')
    } catch (error) {
      console.error('❌ Erreur génération PDF:', error)
      // Fallback vers texte simple
      const textContent = this.generateSimpleText(reportData, config)
      return new Blob([textContent], { type: 'text/plain' })
    }
  }

  // Exporter en Excel avec xlsx
  static async exportToExcel(reportData: ReportData, config: ReportConfig): Promise<Blob> {
    try {
      const XLSX = await import('xlsx')
      
      // Créer un nouveau classeur
      const wb = XLSX.utils.book_new()

      // === FEUILLE RÉSUMÉ ===
      const summaryData = [
        ['Rapport PredictFlow'],
        ['Période', reportData.summary.period],
        ['Généré le', new Date().toLocaleDateString('fr-FR')],
        [],
        ['RÉSUMÉ'],
        ['Équipements totaux', reportData.summary.totalEquipment],
        ['Équipements opérationnels', reportData.summary.operationalEquipment],
        ['Santé globale', `${reportData.summary.overallHealth}%`],
        ['Alertes critiques', reportData.summary.criticalAlerts],
        ['Prédictions générées', reportData.summary.predictionsGenerated],
        ['Maintenances effectuées', reportData.summary.maintenanceCompleted]
      ]
      
      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData)
      XLSX.utils.book_append_sheet(wb, summarySheet, 'Résumé')

      // === FEUILLE ÉQUIPEMENTS ===
      const equipmentHeaders = ['Nom', 'Type', 'Santé (%)', 'Statut', 'Alertes', 'Dernière Maintenance']
      const equipmentData = [equipmentHeaders]
      
      reportData.equipmentStats.forEach(eq => {
        equipmentData.push([
          eq.name,
          eq.type,
          eq.healthScore,
          eq.status,
          eq.alertsCount,
          eq.lastMaintenance
        ])
      })
      
      const equipmentSheet = XLSX.utils.aoa_to_sheet(equipmentData)
      XLSX.utils.book_append_sheet(wb, equipmentSheet, 'Équipements')

      // === FEUILLE RECOMMANDATIONS ===
      const recommendationsData = [['RECOMMANDATIONS']]
      reportData.recommendations.forEach(rec => {
        recommendationsData.push([rec])
      })
      
      const recommendationsSheet = XLSX.utils.aoa_to_sheet(recommendationsData)
      XLSX.utils.book_append_sheet(wb, recommendationsSheet, 'Recommandations')

      // Générer le fichier Excel
      const excelBuffer = XLSX.write(wb, { 
        bookType: 'xlsx', 
        type: 'array'
      })
      
      return new Blob([excelBuffer], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      })
    } catch (error) {
      console.error('❌ Erreur génération Excel:', error)
      // Fallback vers CSV
      const csvContent = this.generateCSVContent(reportData, config)
      return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    }
  }

  // Méthodes utilitaires
  private static addSectionTitle(doc: any, title: string, x: number, y: number) {
    doc.setFontSize(14)
    doc.setTextColor(31, 41, 55) // gray-900
    doc.setFont(undefined, 'bold')
    doc.text(title, x, y)
    doc.setFont(undefined, 'normal')
  }

  private static truncateText(text: string, maxLength: number): string {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
  }

  private static generateSimpleText(reportData: ReportData, config: ReportConfig): string {
    return `Rapport PredictFlow - ${reportData.summary.period}

RÉSUMÉ:
• Équipements totaux: ${reportData.summary.totalEquipment}
• Équipements opérationnels: ${reportData.summary.operationalEquipment}
• Santé globale: ${reportData.summary.overallHealth}%
• Alertes critiques: ${reportData.summary.criticalAlerts}
• Prédictions générées: ${reportData.summary.predictionsGenerated}
• Maintenances effectuées: ${reportData.summary.maintenanceCompleted}

RECOMMANDATIONS:
${reportData.recommendations.map(rec => `• ${rec}`).join('\n')}

ÉQUIPEMENTS (${reportData.equipmentStats.length}):
${reportData.equipmentStats.slice(0, 10).map(eq => 
  `• ${eq.name} (${eq.type}) - Santé: ${eq.healthScore}% - Statut: ${eq.status}`
).join('\n')}
${reportData.equipmentStats.length > 10 ? `\n... et ${reportData.equipmentStats.length - 10} autres équipements` : ''}

---
Généré le ${new Date().toLocaleDateString('fr-FR')} par PredictFlow`
  }

  private static generateCSVContent(reportData: ReportData, config: ReportConfig): string {
    let csv = `Rapport PredictFlow\n`
    csv += `Période,${reportData.summary.period}\n`
    csv += `Généré le,${new Date().toLocaleDateString('fr-FR')}\n\n`
    
    csv += `RÉSUMÉ\n`
    csv += `Équipements totaux,${reportData.summary.totalEquipment}\n`
    csv += `Équipements opérationnels,${reportData.summary.operationalEquipment}\n`
    csv += `Santé globale,${reportData.summary.overallHealth}%\n`
    csv += `Alertes critiques,${reportData.summary.criticalAlerts}\n`
    csv += `Prédictions générées,${reportData.summary.predictionsGenerated}\n`
    csv += `Maintenances effectuées,${reportData.summary.maintenanceCompleted}\n\n`
    
    csv += `RECOMMANDATIONS\n`
    reportData.recommendations.forEach(rec => {
      csv += `${rec}\n`
    })
    csv += `\n`
    
    csv += `ÉQUIPEMENTS\n`
    csv += `Nom,Type,Santé,Statut,Alertes,Dernière Maintenance\n`
    reportData.equipmentStats.forEach(eq => {
      csv += `"${eq.name}","${eq.type}",${eq.healthScore},"${eq.status}",${eq.alertsCount},"${eq.lastMaintenance}"\n`
    })
    
    return csv
  }
}