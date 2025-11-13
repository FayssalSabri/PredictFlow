// components/ExportData.tsx
'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

interface ExportDataProps {
  className?: string
}

export default function ExportData({ className = '' }: ExportDataProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [equipment, setEquipment] = useState<any[]>([])
  const [selectedEquipment, setSelectedEquipment] = useState<string>('all')
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  })
  const [exportType, setExportType] = useState<'csv' | 'json'>('csv')
  const [isMounted, setIsMounted] = useState(false)

  // S'assurer que le composant est monté
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Charger les équipements seulement après le montage
  useEffect(() => {
    if (!isMounted) return
    
    const loadEquipment = async () => {
      try {
        const { data, error } = await supabase
          .from('equipment')
          .select('id, name')
          .order('name')
        
        if (error) {
          console.error('Erreur chargement équipements:', error)
          return
        }
        
        if (data && isMounted) {
          setEquipment(data)
        }
      } catch (error) {
        console.error('Erreur chargement équipements:', error)
      }
    }

    loadEquipment()
  }, [isMounted])

  const handleExport = useCallback(async () => {
    if (!isMounted) return
    
    try {
      let query = supabase
        .from('sensor_data')
        .select(`
          *,
          equipment:equipment_id (name)
        `)

      // Filtrer par équipement
      if (selectedEquipment !== 'all') {
        query = query.eq('equipment_id', selectedEquipment)
      }

      // Filtrer par date
      if (dateRange.start) {
        query = query.gte('timestamp', dateRange.start)
      }
      if (dateRange.end) {
        query = query.lte('timestamp', dateRange.end)
      }

      const { data, error } = await query.order('timestamp', { ascending: false })

      if (error) {
        console.error('Erreur export données:', error)
        return
      }

      if (exportType === 'csv') {
        exportToCSV(data || [])
      } else {
        exportToJSON(data || [])
      }

      setIsOpen(false)
    } catch (error) {
      console.error('Erreur export:', error)
    }
  }, [selectedEquipment, dateRange, exportType, isMounted])

  const exportToCSV = (data: any[]) => {
    if (!isMounted) return
    
    const headers = ['Date', 'Équipement', 'Température', 'Vibration', 'Pression', 'Vitesse rotation', 'Voltage']
    const csvContent = [
      headers.join(','),
      ...data.map(row => [
        new Date(row.timestamp).toLocaleString('fr-FR'),
        row.equipment?.name || 'N/A',
        row.temperature,
        row.vibration,
        row.pressure,
        row.rotation_speed,
        row.voltage
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `predictflow-export-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const exportToJSON = (data: any[]) => {
    if (!isMounted) return
    
    const jsonContent = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `predictflow-export-${new Date().toISOString().split('T')[0]}.json`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Ne pas rendre le composant tant qu'il n'est pas monté
  if (!isMounted) {
    return (
      <button
        className={`p-2 text-gray-600 hover:text-blue-600 transition-colors ${className}`}
        disabled
      >
        <span className="text-lg">📤</span>
      </button>
    )
  }

  return (
    <div className="relative">
      {/* Bouton d'export */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-2 text-gray-600 hover:text-blue-600 transition-colors ${className}`}
        title="Exporter les données"
      >
        <span className="text-lg">📤</span>
      </button>

      {/* Modal d'export */}
      {isOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Modal */}
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-xl z-50 min-w-80">
            <h3 className="text-lg font-semibold mb-4">Exporter les données</h3>
            
            <div className="space-y-4">
              {/* Sélection de l'équipement */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Équipement
                </label>
                <select
                  value={selectedEquipment}
                  onChange={(e) => setSelectedEquipment(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Tous les équipements</option>
                  {equipment.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Plage de dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de début
                  </label>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de fin
                  </label>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Type d'export */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Format d'export
                </label>
                <div className="flex space-x-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="csv"
                      checked={exportType === 'csv'}
                      onChange={(e) => setExportType(e.target.value as 'csv')}
                      className="mr-2"
                    />
                    CSV
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="json"
                      checked={exportType === 'json'}
                      onChange={(e) => setExportType(e.target.value as 'json')}
                      className="mr-2"
                    />
                    JSON
                  </label>
                </div>
              </div>

              {/* Boutons d'action */}
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleExport}
                  className="px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
                >
                  Exporter
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}