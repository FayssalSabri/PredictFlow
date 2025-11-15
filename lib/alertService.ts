// lib/alertService.ts - Version complète corrigée
import { supabase } from './supabase'
import { NotificationService } from './notificationService'

export interface AlertThresholds {
  temperature: { warning: number; critical: number }
  vibration: { warning: number; critical: number }
  pressure: { warning: number; critical: number }
  rotation_speed: { warning: number; critical: number }
  voltage: { warning: number; critical: number }
}

export interface SensorAlert {
  metric: string
  value: number
  threshold: number
  level: 'warning' | 'critical'
  equipment: any
}

export class AlertService {
  // Vérifier les données de capteurs et générer des alertes
  static async checkSensorAlerts(
    equipmentId: string, 
    sensorData: any, 
    userId: string
  ): Promise<SensorAlert[]> {
    try {
      // Récupérer l'équipement avec ses seuils
      const { data: equipment, error } = await supabase
        .from('equipment')
        .select('*')
        .eq('id', equipmentId)
        .single()

      if (error || !equipment) {
        console.error('❌ Erreur récupération équipement:', error)
        return []
      }

      const thresholds: AlertThresholds = equipment.alert_thresholds || this.getDefaultThresholds()
      const alerts: SensorAlert[] = []

      // Vérifier chaque métrique
      const checks = [
        { metric: 'temperature', value: sensorData.temperature, thresholds: thresholds.temperature },
        { metric: 'vibration', value: sensorData.vibration, thresholds: thresholds.vibration },
        { metric: 'pressure', value: sensorData.pressure, thresholds: thresholds.pressure },
        { metric: 'rotation_speed', value: sensorData.rotation_speed, thresholds: thresholds.rotation_speed },
        { metric: 'voltage', value: sensorData.voltage, thresholds: thresholds.voltage },
      ]

      for (const check of checks) {
        const alert = this.checkMetric(
          check.metric, 
          check.value, 
          check.thresholds, 
          equipment
        )
        if (alert) {
          alerts.push(alert)
          
          // Créer une notification pour l'alerte
          await this.createAlertNotification(alert, userId, sensorData)
        }
      }

      return alerts

    } catch (error) {
      console.error('❌ Erreur vérification alertes:', error)
      return []
    }
  }

  private static checkMetric(
    metric: string, 
    value: number, 
    thresholds: { warning: number; critical: number }, 
    equipment: any
  ): SensorAlert | null {
    // Ignorer les checks si le seuil est à 0 (métrique non applicable)
    if (thresholds.critical === 0) return null

    if (value >= thresholds.critical) {
      return {
        metric,
        value,
        threshold: thresholds.critical,
        level: 'critical',
        equipment
      }
    } else if (value >= thresholds.warning) {
      return {
        metric,
        value,
        threshold: thresholds.warning,
        level: 'warning',
        equipment
      }
    }

    return null
  }

  private static async createAlertNotification(
    alert: SensorAlert, 
    userId: string, 
    sensorData: any
  ) {
    try {
      // Convertir le level en priorité numérique
      const priority = alert.level === 'critical' ? 5 : 3

      // Appel corrigé avec la priorité numérique
      await NotificationService.createSensorAlertNotification(
        userId,
        alert.equipment,
        sensorData,
        alert.metric,
        priority,      // Priorité numérique (5 pour critical, 3 pour warning)
        alert.value    // Valeur de la métrique
      )

      console.log(`🔔 Notification ${alert.level} créée pour ${alert.equipment.name} - ${alert.metric}`)
    } catch (error) {
      console.error('❌ Erreur création notification alerte:', error)
    }
  }

  private static getDefaultThresholds(): AlertThresholds {
    return {
      temperature: { warning: 70, critical: 80 },
      vibration: { warning: 3, critical: 5 },
      pressure: { warning: 150, critical: 200 },
      rotation_speed: { warning: 3200, critical: 3500 },
      voltage: { warning: 400, critical: 420 }
    }
  }

  // Récupérer l'état de santé d'un équipement
  static async getEquipmentHealth(equipmentId: string) {
    try {
      // Récupérer les dernières données de capteurs
      const { data: latestData } = await supabase
        .from('sensor_data')
        .select('*')
        .eq('equipment_id', equipmentId)
        .order('timestamp', { ascending: false })
        .limit(10)

      if (!latestData || latestData.length === 0) {
        return { status: 'unknown', score: 0, alerts: [] }
      }

      // Récupérer l'équipement avec ses seuils
      const { data: equipment } = await supabase
        .from('equipment')
        .select('*')
        .eq('id', equipmentId)
        .single()

      if (!equipment) {
        return { status: 'unknown', score: 0, alerts: [] }
      }

      const thresholds: AlertThresholds = equipment.alert_thresholds || this.getDefaultThresholds()
      let alertCount = 0
      let totalMetrics = 0
      const currentAlerts: SensorAlert[] = []

      // Analyser les dernières données
      for (const data of latestData) {
        const alerts = await this.checkSensorAlerts(equipmentId, data, '') // userId vide pour éviter les notifications
        alertCount += alerts.length
        totalMetrics += 5 // 5 métriques par enregistrement
        
        // Ajouter les alertes actuelles
        if (data === latestData[0]) { // Seulement les dernières données
          currentAlerts.push(...alerts)
        }
      }

      // Calculer le score de santé (0-100)
      const healthScore = Math.max(0, 100 - (alertCount / totalMetrics) * 100)
      
      // Déterminer le statut
      let status: 'healthy' | 'warning' | 'critical' | 'unknown' = 'healthy'
      if (healthScore >= 90) status = 'healthy'
      else if (healthScore >= 70) status = 'warning'
      else status = 'critical'

      return {
        status,
        score: Math.round(healthScore),
        alerts: currentAlerts,
        lastUpdate: latestData[0]?.timestamp
      }

    } catch (error) {
      console.error('❌ Erreur calcul santé équipement:', error)
      return { status: 'unknown', score: 0, alerts: [] }
    }
  }

  // Récupérer les statistiques d'alertes globales
  static async getAlertStatistics() {
    try {
      const { data: equipment } = await supabase
        .from('equipment')
        .select('id, name, status')

      if (!equipment) {
        return { total: 0, critical: 0, warning: 0, healthy: 0 }
      }

      let criticalCount = 0
      let warningCount = 0
      let healthyCount = 0

      // Vérifier la santé de chaque équipement
      for (const eq of equipment) {
        const health = await this.getEquipmentHealth(eq.id)
        
        if (health.status === 'critical') criticalCount++
        else if (health.status === 'warning') warningCount++
        else if (health.status === 'healthy') healthyCount++
      }

      return {
        total: equipment.length,
        critical: criticalCount,
        warning: warningCount,
        healthy: healthyCount
      }

    } catch (error) {
      console.error('❌ Erreur statistiques alertes:', error)
      return { total: 0, critical: 0, warning: 0, healthy: 0 }
    }
  }

  // Mettre à jour les seuils d'alerte d'un équipement
  static async updateAlertThresholds(equipmentId: string, thresholds: Partial<AlertThresholds>) {
    try {
      const { data: equipment } = await supabase
        .from('equipment')
        .select('alert_thresholds')
        .eq('id', equipmentId)
        .single()

      if (!equipment) {
        throw new Error('Équipement non trouvé')
      }

      const currentThresholds = equipment.alert_thresholds || this.getDefaultThresholds()
      const updatedThresholds = { ...currentThresholds, ...thresholds }

      const { data, error } = await supabase
        .from('equipment')
        .update({ alert_thresholds: updatedThresholds })
        .eq('id', equipmentId)
        .select()

      if (error) throw error

      console.log(`✅ Seuils d'alerte mis à jour pour l'équipement ${equipmentId}`)
      return data

    } catch (error) {
      console.error('❌ Erreur mise à jour seuils:', error)
      throw error
    }
  }

  // Récupérer l'historique des alertes pour un équipement
  static async getAlertHistory(equipmentId: string, limit: number = 50) {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('equipment_id', equipmentId)
        .eq('type', 'alert')
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error

      return data || []

    } catch (error) {
      console.error('❌ Erreur récupération historique alertes:', error)
      return []
    }
  }

  // Marquer une alerte comme résolue
  static async resolveAlert(notificationId: string) {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .update({ read: true, resolved_at: new Date().toISOString() })
        .eq('id', notificationId)
        .select()

      if (error) throw error

      console.log(`✅ Alerte ${notificationId} marquée comme résolue`)
      return data

    } catch (error) {
      console.error('❌ Erreur résolution alerte:', error)
      throw error
    }
  }
}