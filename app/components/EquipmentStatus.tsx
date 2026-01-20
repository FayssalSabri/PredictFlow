'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Equipment } from '@/lib/types'
import { Cpu, MapPin, ChevronRight, Activity, Beaker } from 'lucide-react'
import Link from 'next/link'
import { useSimulation } from '../contexts/SimulationContext'

export default function EquipmentStatus() {
  const { isSimulating } = useSimulation()
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEquipment = async () => {
      const { data, error } = await supabase
        .from('equipment')
        .select('*')
        .order('name')

      if (error) {
        console.error('Error fetching equipment:', error)
      } else {
        setEquipment(data || [])
      }
      setLoading(false)
    }

    fetchEquipment()
  }, [])

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="animate-pulse bg-secondary-50 h-16 rounded-2xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {equipment.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between p-4 bg-white border border-secondary-100 rounded-2xl hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/5 transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-secondary-50 flex items-center justify-center text-lg border border-secondary-100 group-hover:scale-110 transition-transform">
              {item.type.includes('Compresseur') ? '💨' :
                item.type.includes('Moteur') ? '⚙️' :
                  item.type.includes('Pompe') ? '💧' :
                    item.type.includes('Générateur') ? '⚡' :
                      item.type.includes('Ventilateur') ? '🌬️' : <Cpu className="w-5 h-5 text-secondary-400" />}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-secondary-900 leading-none">{item.name}</h3>
                <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'operational' ? 'bg-success shadow-[0_0_8px_rgba(16,185,129,0.5)]' :
                  item.status === 'maintenance' ? 'bg-warning shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'bg-danger animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]'
                  }`} />
              </div>
              <div className="flex items-center gap-3 mt-1.5">
                <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest flex items-center gap-1">
                  <MapPin className="w-2.5 h-2.5" />
                  {item.location}
                </p>
                <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded bg-secondary-50 border border-secondary-100 italic text-secondary-500">
                  <Activity className="w-2 h-2" />
                  AI Sync
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-black tracking-tighter transition-all ${(isSimulating && item.status === 'operational') || item.status === 'danger' ? 'text-danger' :
                    item.status === 'maintenance' ? 'text-warning' : 'text-success'
                  }`}>
                  {isSimulating && item.status === 'operational' ? '32.1% (Abnormal)' :
                    item.status === 'operational' ? '98.2%' :
                      item.status === 'maintenance' ? '64.5%' : '28.1%'}
                </span>
                <div className={`w-2 h-2 rounded-full flex items-center justify-center ${(isSimulating && item.status === 'operational') || item.status === 'danger' ? 'text-danger rotate-180' : 'text-success'
                  }`}>
                  <ChevronRight className="w-3 h-3 rotate-[-90deg] stroke-[4]" />
                </div>
              </div>
              <div className="w-24 h-1.5 bg-secondary-100 rounded-full overflow-hidden flex">
                <div
                  className={`h-full transition-all duration-1000 ease-out rounded-full ${(isSimulating && item.status === 'operational') || item.status === 'danger' ? 'bg-gradient-to-r from-danger/50 to-danger shadow-[0_0_8px_rgba(239,68,68,0.4)]' :
                    item.status === 'maintenance' ? 'bg-gradient-to-r from-warning/50 to-warning' : 'bg-gradient-to-r from-success/50 to-success shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                    }`}
                  style={{ width: isSimulating && item.status === 'operational' ? '32%' : item.status === 'operational' ? '98%' : item.status === 'maintenance' ? '64%' : '28%' }}
                />
              </div>
            </div>

            <Link
              href={`/equipment/${item.id}`}
              className="p-2 text-secondary-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all border border-transparent hover:border-primary-100"
            >
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      ))}

      {equipment.length === 0 && (
        <div className="text-center py-12 bg-secondary-50 rounded-3xl border border-dashed border-secondary-200">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Activity className="w-6 h-6 text-secondary-300" />
          </div>
          <p className="text-sm font-bold text-secondary-900">Aucun actif</p>
          <p className="text-xs text-secondary-500 mt-1">Initialisez votre parc via Supabase.</p>
        </div>
      )}
    </div>
  )
}