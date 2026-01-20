'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Equipment } from '@/lib/types'
import { Cpu, MapPin, ChevronRight, Activity } from 'lucide-react'
import Link from 'next/link'

export default function EquipmentStatus() {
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
                <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'operational' ? 'bg-success' :
                    item.status === 'maintenance' ? 'bg-warning' : 'bg-danger animate-ping'
                  }`} />
              </div>
              <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest mt-1.5 flex items-center gap-1">
                <MapPin className="w-2.5 h-2.5" />
                {item.location}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className={`text-[10px] font-bold uppercase tracking-widest ${item.status === 'operational' ? 'text-success' :
                  item.status === 'maintenance' ? 'text-warning' : 'text-danger'
                }`}>
                {item.status === 'operational' ? 'Stable' :
                  item.status === 'maintenance' ? 'Prévu' : 'Critique'}
              </span>
              <div className="w-12 h-1 bg-secondary-100 rounded-full mt-1 overflow-hidden">
                <div className={`h-full rounded-full ${item.status === 'operational' ? 'bg-success' :
                    item.status === 'maintenance' ? 'bg-warning' : 'bg-danger'
                  }`} style={{ width: item.status === 'operational' ? '100%' : item.status === 'maintenance' ? '60%' : '30%' }} />
              </div>
            </div>

            <Link
              href={`/equipment/${item.id}`}
              className="p-2 text-secondary-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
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