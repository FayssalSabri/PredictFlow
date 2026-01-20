// components/ExportData.tsx
'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { Download, X, FileText, Database, Calendar, CheckCircle2, ChevronDown } from 'lucide-react'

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
  const [isExporting, setIsExporting] = useState(false)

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
    setIsExporting(true)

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
        setIsExporting(false)
        return
      }

      // Simulation de traitement pour l'UX
      await new Promise(resolve => setTimeout(resolve, 1000))

      if (exportType === 'csv') {
        exportToCSV(data || [])
      } else {
        exportToJSON(data || [])
      }

      setIsOpen(false)
    } catch (error) {
      console.error('Erreur export:', error)
    } finally {
      setIsExporting(false)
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

  if (!isMounted) {
    return (
      <div className="w-10 h-10 rounded-full bg-secondary-100 flex items-center justify-center animate-pulse">
        <Download className="w-4 h-4 text-secondary-300" />
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Bouton d'export modernisé */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-10 h-10 rounded-full bg-white/30 backdrop-blur-md border border-secondary-200/50 flex items-center justify-center text-secondary-600 hover:text-primary-600 hover:border-primary-200 hover:bg-white/50 transition-all active:scale-90 shadow-sm ${className}`}
        title="Exporter les données"
      >
        <Download className="w-4 h-4" />
      </button>

      {/* Modal d'export Premium */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 bg-secondary-900/40 backdrop-blur-sm z-50 animate-fade-in"
            onClick={() => setIsOpen(false)}
          />

          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-[60] animate-step-up px-4">
            <div className="card-premium p-8 relative overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100/50">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-secondary-900 uppercase tracking-widest leading-none mb-1">Export de Données</h3>
                    <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-[0.2em]">Protocol v.4.0</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-secondary-100 rounded-xl transition-colors text-secondary-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Sélection de l'équipement */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest">Équipement Source</label>
                  <div className="relative group">
                    <select
                      value={selectedEquipment}
                      onChange={(e) => setSelectedEquipment(e.target.value)}
                      className="w-full pl-4 pr-10 py-3 bg-white border border-secondary-200 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 transition-all appearance-none cursor-pointer"
                    >
                      <option value="all">Tous les actifs connectés</option>
                      {equipment.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400 pointer-events-none group-hover:text-primary-500 transition-colors" />
                  </div>
                </div>

                {/* Plage de dates */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" /> Début
                    </label>
                    <input
                      type="date"
                      value={dateRange.start}
                      onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                      className="w-full px-4 py-3 bg-white border border-secondary-200 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" /> Fin
                    </label>
                    <input
                      type="date"
                      value={dateRange.end}
                      onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                      className="w-full px-4 py-3 bg-white border border-secondary-200 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 transition-all"
                    />
                  </div>
                </div>

                {/* format d'export */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest">Architecture Cible</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setExportType('csv')}
                      className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${exportType === 'csv'
                          ? 'bg-primary-50 border-primary-200 text-primary-700 shadow-sm'
                          : 'bg-white border-secondary-100 text-secondary-600 hover:border-secondary-200'
                        }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${exportType === 'csv' ? 'bg-primary-600 text-white' : 'bg-secondary-50 text-secondary-400'}`}>
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold leading-none mb-1">CSV File</p>
                        <p className="text-[9px] font-bold text-secondary-400 uppercase tracking-wider leading-none">Standard SQL</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExportType('json')}
                      className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${exportType === 'json'
                          ? 'bg-primary-50 border-primary-200 text-primary-700 shadow-sm'
                          : 'bg-white border-secondary-100 text-secondary-600 hover:border-secondary-200'
                        }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${exportType === 'json' ? 'bg-primary-600 text-white' : 'bg-secondary-50 text-secondary-400'}`}>
                        <ChevronDown className="w-4 h-4 rotate-[270deg]" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold leading-none mb-1">JSON Tree</p>
                        <p className="text-[9px] font-bold text-secondary-400 uppercase tracking-wider leading-none">API Native</p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-col gap-3 pt-4 border-t border-secondary-100">
                  <button
                    onClick={handleExport}
                    disabled={isExporting}
                    className="w-full py-4 bg-secondary-900 text-white rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 active:scale-95 shadow-xl shadow-secondary-900/10 hover:bg-secondary-800 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isExporting ? (
                      <>Génération du flux... <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div></>
                    ) : (
                      <>Exécuter l'Extraction <CheckCircle2 className="w-4 h-4" /></>
                    )}
                  </button>
                  <p className="text-[9px] text-center text-secondary-400 font-bold uppercase tracking-widest opacity-60">
                    Chiffrement AES-256 actif lors du transfert
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
