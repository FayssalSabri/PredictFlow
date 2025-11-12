'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface ExportOptions {
  format: 'csv' | 'json' | 'pdf'
  dateRange: {
    start: string
    end: string
  }
  dataTypes: ('sensor_data' | 'predictions' | 'maintenance')[]
  equipmentFilter: string[]
}

export default function ExportData() {
  const [isOpen, setIsOpen] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [options, setOptions] = useState<ExportOptions>({
    format: 'csv',
    dateRange: {
      start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 derniers jours
      end: new Date().toISOString().split('T')[0]
    },
    dataTypes: ['sensor_data', 'predictions'],
    equipmentFilter: []
  })

  const [equipment, setEquipment] = useState<any[]>([])

  // Charger la liste des équipements
  useState(() => {
    const loadEquipment = async () => {
      const { data } = await supabase
        .from('equipment')
        .select('id, name')
        .order('name')
      setEquipment(data || [])
    }
    loadEquipment()
  })

  const generateCSV = (data: any[]): string => {
    if (data.length === 0) return ''
    
    const headers = Object.keys(data[0]).join(',')
    const rows = data.map(row => 
      Object.values(row).map(value => 
        typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value
      ).join(',')
    ).join('\n')
    
    return `${headers}\n${rows}`
  }

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleExport = async () => {
    setExporting(true)
    
    try {
      let exportData: any = {}
      let filename = `predictflow_export_${new Date().toISOString().split('T')[0]}`

      // Exporter les données de capteurs
      if (options.dataTypes.includes('sensor_data')) {
        let query = supabase
          .from('sensor_data')
          .select('*, equipment(name)')
          .gte('timestamp', options.dateRange.start)
          .lte('timestamp', options.dateRange.end)

        if (options.equipmentFilter.length > 0) {
          query = query.in('equipment_id', options.equipmentFilter)
        }

        const { data } = await query
        exportData.sensor_data = data || []
      }

      // Exporter les prédictions
      if (options.dataTypes.includes('predictions')) {
        let query = supabase
          .from('predictions')
          .select('*, equipment(name, type)')
          .gte('prediction_timestamp', options.dateRange.start)
          .lte('prediction_timestamp', options.dateRange.end)

        if (options.equipmentFilter.length > 0) {
          query = query.in('equipment_id', options.equipmentFilter)
        }

        const { data } = await query
        exportData.predictions = data || []
      }

      // Générer le fichier selon le format
      switch (options.format) {
        case 'csv':
          const csvContent = Object.entries(exportData)
            .map(([key, data]: [string, any]) => 
              `=== ${key.toUpperCase()} ===\n${generateCSV(data)}`
            )
            .join('\n\n')
          downloadFile(csvContent, `${filename}.csv`, 'text/csv')
          break

        case 'json':
          downloadFile(
            JSON.stringify(exportData, null, 2),
            `${filename}.json`,
            'application/json'
          )
          break

        case 'pdf':
          // Simulation - dans un vrai projet, utiliser une lib PDF
          const pdfContent = `Rapport PredictFlow\n\n${Object.entries(exportData)
            .map(([key, data]: [string, any]) => 
              `${key}: ${data.length} enregistrements`
            )
            .join('\n')}`
          downloadFile(pdfContent, `${filename}.txt`, 'text/plain')
          break
      }

      alert('✅ Export terminé avec succès!')

    } catch (error) {
      console.error('Erreur export:', error)
      alert('❌ Erreur lors de l\'export')
    } finally {
      setExporting(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <span>Exporter</span>
      </button>

      {/* Modal d'export */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">📤 Exporter les Données</h3>
            
            <div className="space-y-4">
              {/* Format */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Format d'export
                </label>
                <select
                  value={options.format}
                  onChange={(e) => setOptions(prev => ({
                    ...prev,
                    format: e.target.value as 'csv' | 'json' | 'pdf'
                  }))}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="csv">CSV (Excel)</option>
                  <option value="json">JSON</option>
                  <option value="pdf">Rapport PDF</option>
                </select>
              </div>

              {/* Plage de dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date de début
                  </label>
                  <input
                    type="date"
                    value={options.dateRange.start}
                    onChange={(e) => setOptions(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, start: e.target.value }
                    }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date de fin
                  </label>
                  <input
                    type="date"
                    value={options.dateRange.end}
                    onChange={(e) => setOptions(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, end: e.target.value }
                    }))}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>

              {/* Types de données */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Données à exporter
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'sensor_data', label: '📊 Données des capteurs' },
                    { value: 'predictions', label: '🔮 Prédictions LSTM' },
                    { value: 'maintenance', label: '🔧 Historique maintenance' }
                  ].map((type) => (
                    <label key={type.value} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={options.dataTypes.includes(type.value as any)}
                        onChange={(e) => {
                          const newTypes = e.target.checked
                            ? [...options.dataTypes, type.value as any]
                            : options.dataTypes.filter(t => t !== type.value)
                          setOptions(prev => ({ ...prev, dataTypes: newTypes }))
                        }}
                        className="mr-2"
                      />
                      {type.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Filtre équipements */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Équipements (optionnel)
                </label>
                <select
                  multiple
                  value={options.equipmentFilter}
                  onChange={(e) => {
                    const selected = Array.from(e.target.selectedOptions, option => option.value)
                    setOptions(prev => ({ ...prev, equipmentFilter: selected }))
                  }}
                  className="w-full p-2 border border-gray-300 rounded-md h-32"
                >
                  {equipment.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.name}
                    </option>
                  ))}
                </select>
                <div className="text-xs text-gray-500 mt-1">
                  Ctrl+Click pour sélectionner multiple
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Annuler
              </button>
              <button
                onClick={handleExport}
                disabled={exporting || options.dataTypes.length === 0}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {exporting ? 'Export en cours...' : 'Exporter'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}