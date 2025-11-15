// components/ReportGenerator.tsx - Version avec gestion d'hydratation
'use client'
import { useState, useEffect } from 'react'
import { ReportService, ReportConfig, ReportData } from '@/lib/reportService'
import { supabase } from '@/lib/supabase'

interface Equipment {
  id: string
  name: string
  type: string
}

// Hook personnalisé pour éviter les problèmes d'hydratation
function useHydrationSafeState<T>(initialValue: T) {
  const [value, setValue] = useState<T>(initialValue)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  return [isClient ? value : initialValue, setValue] as const
}

export default function ReportGenerator() {
  const [config, setConfig] = useHydrationSafeState<ReportConfig>({
    type: 'daily',
    startDate: '',
    endDate: '',
    equipmentIds: [],
    includePredictions: true,
    includeAlerts: true,
    includeMaintenance: true,
    format: 'pdf'
  })
  
  const [equipment, setEquipment] = useHydrationSafeState<Equipment[]>([])
  const [loading, setLoading] = useHydrationSafeState(false)
  const [exporting, setExporting] = useHydrationSafeState(false)
  const [generatedReport, setGeneratedReport] = useHydrationSafeState<ReportData | null>(null)
  const [previewMode, setPreviewMode] = useHydrationSafeState(false)
  const [error, setError] = useHydrationSafeState<string | null>(null)
  const [isClient, setIsClient] = useHydrationSafeState(false)

  useEffect(() => {
    setIsClient(true)
    loadEquipment()
    setDefaultDates()
  }, [])

  // Mettre à jour les dates seulement côté client
  useEffect(() => {
    if (isClient) {
      setDefaultDates()
    }
  }, [config.type, isClient])

  const loadEquipment = async () => {
    try {
      const { data, error } = await supabase
        .from('equipment')
        .select('id, name, type')
        .order('name')
      
      if (error) throw error
      if (data) setEquipment(data)
    } catch (error) {
      console.error('Erreur chargement équipements:', error)
      setError('Erreur lors du chargement des équipements')
    }
  }

  const setDefaultDates = () => {
    if (!isClient) return

    const now = new Date()
    let startDate = new Date()
    
    switch (config.type) {
      case 'daily':
        startDate = now
        break
      case 'weekly':
        startDate = new Date(now.setDate(now.getDate() - 7))
        break
      case 'monthly':
        startDate = new Date(now.setMonth(now.getMonth() - 1))
        break
      case 'custom':
        return
    }
    
    setConfig(prev => ({
      ...prev,
      startDate: startDate.toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0]
    }))
  }

  const generateReport = async () => {
    setLoading(true)
    setError(null)
    try {
      // Validation des dates
      const start = new Date(config.startDate)
      const end = new Date(config.endDate)
      
      if (start > end) {
        setError('La date de début ne peut pas être après la date de fin')
        return
      }

      if (config.equipmentIds?.length === 0) {
        setError('Veuillez sélectionner au moins un équipement')
        return
      }

      const reportData = await ReportService.generateReportData(config)
      setGeneratedReport(reportData)
      setPreviewMode(true)
    } catch (error) {
      console.error('❌ Erreur génération rapport:', error)
      setError('Erreur lors de la génération du rapport')
    } finally {
      setLoading(false)
    }
  }

  const exportReport = async () => {
    if (!generatedReport) return

    setExporting(true)
    setError(null)
    try {
      let blob: Blob
      let filename: string

      switch (config.format) {
        case 'pdf':
          blob = await ReportService.exportToPDF(generatedReport, config)
          filename = `predictflow-rapport-${config.type}-${new Date().toISOString().split('T')[0]}.pdf`
          break
        case 'excel':
          blob = await ReportService.exportToExcel(generatedReport, config)
          filename = `predictflow-rapport-${config.type}-${new Date().toISOString().split('T')[0]}.xlsx`
          break
        default:
          const jsonContent = JSON.stringify(generatedReport, null, 2)
          blob = new Blob([jsonContent], { type: 'application/json' })
          filename = `predictflow-rapport-${config.type}-${new Date().toISOString().split('T')[0]}.json`
      }

      // Créer un URL object pour le téléchargement
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.style.display = 'none'
      
      document.body.appendChild(link)
      link.click()
      
      // Nettoyer
      setTimeout(() => {
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      }, 100)

    } catch (error) {
      console.error('❌ Erreur export rapport:', error)
      setError('Erreur lors de l\'export du rapport')
    } finally {
      setExporting(false)
    }
  }

  const toggleEquipmentSelection = (equipmentId: string) => {
    setConfig(prev => {
      const currentIds = prev.equipmentIds || []
      const newIds = currentIds.includes(equipmentId)
        ? currentIds.filter(id => id !== equipmentId)
        : [...currentIds, equipmentId]
      
      return { ...prev, equipmentIds: newIds }
    })
  }

  const selectAllEquipment = () => {
    setConfig(prev => ({
      ...prev,
      equipmentIds: equipment.map(eq => eq.id)
    }))
  }

  const clearEquipmentSelection = () => {
    setConfig(prev => ({ ...prev, equipmentIds: [] }))
  }

  const getSelectedEquipmentCount = () => {
    return config.equipmentIds?.length || 0
  }

  // Rendu conditionnel pour éviter les mismatches d'hydratation
  if (!isClient) {
    return (
      <div className="bg-white rounded-lg shadow-lg border border-gray-200">
        <div className="p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (previewMode && generatedReport) {
    return (
      <div className="bg-white rounded-lg shadow-lg border border-gray-200">
        {/* En-tête de prévisualisation */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Aperçu du Rapport</h2>
              <p className="text-gray-600 text-sm mt-1">{generatedReport.summary.period}</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setPreviewMode(false)}
                className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                ← Retour
              </button>
              <button
                onClick={exportReport}
                disabled={exporting}
                className="px-4 py-2 text-sm text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
              >
                {exporting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Export...</span>
                  </>
                ) : (
                  <>
                    <span>📥</span>
                    <span>Exporter ({config.format.toUpperCase()})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <div className="flex items-center">
              <span className="text-red-600 mr-2">❌</span>
              <span className="text-red-800 text-sm">{error}</span>
            </div>
          </div>
        )}

        <div className="p-6 space-y-6 max-h-96 overflow-y-auto">
          {/* Résumé */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="text-2xl font-bold text-blue-700">{generatedReport.summary.totalEquipment}</div>
              <div className="text-blue-600 text-sm">Équipements</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="text-2xl font-bold text-green-700">{generatedReport.summary.operationalEquipment}</div>
              <div className="text-green-600 text-sm">Opérationnels</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <div className="text-2xl font-bold text-red-700">{generatedReport.summary.criticalAlerts}</div>
              <div className="text-red-600 text-sm">Alertes</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <div className="text-2xl font-bold text-purple-700">{generatedReport.summary.overallHealth}%</div>
              <div className="text-purple-600 text-sm">Santé globale</div>
            </div>
          </div>

          {/* Recommandations */}
          {generatedReport.recommendations.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">📋 Recommandations</h3>
              <div className="space-y-2">
                {generatedReport.recommendations.map((rec, index) => (
                  <div key={index} className="flex items-start space-x-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <span className="text-yellow-600 mt-0.5">•</span>
                    <span className="text-yellow-800">{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Équipements */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">🏭 Équipements ({generatedReport.equipmentStats.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {generatedReport.equipmentStats.slice(0, 6).map((eq, index) => (
                <div key={index} className="p-3 border border-gray-200 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">{eq.name}</h4>
                      <p className="text-sm text-gray-600">{eq.type}</p>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      eq.healthScore >= 80 ? 'bg-green-100 text-green-800' :
                      eq.healthScore >= 60 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {eq.healthScore}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {generatedReport.equipmentStats.length > 6 && (
              <p className="text-sm text-gray-500 mt-2">
                + {generatedReport.equipmentStats.length - 6} autres équipements...
              </p>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200">
      {/* En-tête */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h2 className="text-xl font-semibold text-gray-900">Générateur de Rapports</h2>
        <p className="text-gray-600 text-sm mt-1">
          Générez des rapports détaillés sur la performance de vos équipements
        </p>
      </div>

      {/* Configuration du rapport */}
      <div className="p-6 space-y-6">
        {/* Type de rapport et période */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de rapport
            </label>
            <select
              value={config.type}
              onChange={(e) => setConfig(prev => ({ ...prev, type: e.target.value as any }))}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="daily">Journalier</option>
              <option value="weekly">Hebdomadaire</option>
              <option value="monthly">Mensuel</option>
              <option value="custom">Personnalisé</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date de début
            </label>
            <input
              type="date"
              value={config.startDate}
              onChange={(e) => setConfig(prev => ({ ...prev, startDate: e.target.value }))}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date de fin
            </label>
            <input
              type="date"
              value={config.endDate}
              onChange={(e) => setConfig(prev => ({ ...prev, endDate: e.target.value }))}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Sélection des équipements */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-medium text-gray-700">
              Équipements à inclure
            </label>
            <div className="flex space-x-2">
              <button
                onClick={selectAllEquipment}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Tout sélectionner
              </button>
              <button
                onClick={clearEquipmentSelection}
                className="text-xs text-gray-600 hover:text-gray-800"
              >
                Tout désélectionner
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-32 overflow-y-auto border border-gray-200 rounded-md p-2">
            {equipment.map((eq) => (
              <label key={eq.id} className="flex items-center space-x-2 p-1 hover:bg-gray-50 rounded">
                <input
                  type="checkbox"
                  checked={config.equipmentIds?.includes(eq.id) || false}
                  onChange={() => toggleEquipmentSelection(eq.id)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 truncate">{eq.name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Options d'inclusion */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Données à inclure
          </label>
          <div className="flex space-x-6">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={config.includePredictions}
                onChange={(e) => setConfig(prev => ({ ...prev, includePredictions: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Prédictions</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={config.includeAlerts}
                onChange={(e) => setConfig(prev => ({ ...prev, includeAlerts: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Alertes</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={config.includeMaintenance}
                onChange={(e) => setConfig(prev => ({ ...prev, includeMaintenance: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Maintenance</span>
            </label>
          </div>
        </div>

        {/* Format d'export */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Format d'export
          </label>
          <div className="flex space-x-4">
            {(['pdf', 'excel', 'json'] as const).map((format) => (
              <label key={format} className="flex items-center space-x-2">
                <input
                  type="radio"
                  value={format}
                  checked={config.format === format}
                  onChange={(e) => setConfig(prev => ({ ...prev, format: e.target.value as any }))}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 capitalize">{format}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Bouton de génération */}
        <div className="flex justify-end pt-4">
          <button
            onClick={generateReport}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <span className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Génération...</span>
              </span>
            ) : (
              'Générer le Rapport'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}