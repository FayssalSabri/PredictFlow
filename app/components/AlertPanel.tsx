'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Prediction } from '@/lib/types'
import { AlertCircle, Clock, MapPin, ChevronRight, Bell } from 'lucide-react'
import Link from 'next/link'

export default function AlertPanel() {
  const [alerts, setAlerts] = useState<Prediction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAlerts = async () => {
      const { data, error } = await supabase
        .from('predictions')
        .select('*, equipment(name, location)')
        .eq('is_active', true)
        .order('predicted_failure_time', { ascending: true })
        .limit(10)

      if (error) {
        console.error('Error fetching alerts:', error)
      } else {
        setAlerts(data || [])
      }
      setLoading(false)
    }

    fetchAlerts()

    const subscription = supabase
      .channel('predictions')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'predictions' },
        (payload) => {
          setAlerts(prev => [payload.new as Prediction, ...prev.slice(0, 9)])
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2].map(i => (
          <div key={i} className="animate-pulse bg-secondary-50 h-24 rounded-2xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {alerts.length > 0 ? (
        alerts.map((alert) => (
          <div
            key={alert.id}
            className="group p-4 bg-white border border-secondary-100 rounded-2xl hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/5 transition-all"
          >
            <div className="flex items-start gap-4">
              <div className={`mt-1 p-2 rounded-xl shrink-0 ${alert.alert_level === 'high' ? 'bg-danger/10 text-danger' :
                  alert.alert_level === 'medium' ? 'bg-orange-100 text-orange-600' : 'bg-primary-50 text-primary-600'
                }`}>
                <AlertCircle className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="font-bold text-secondary-900 truncate">
                    {(alert as any).equipment?.name || 'Équipement'}
                  </h3>
                  <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest whitespace-nowrap">
                    {(alert.failure_probability * 100).toFixed(0)}% Risque
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-secondary-500 mb-3">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(alert.predicted_failure_time).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                  </div>
                  <div className="flex items-center gap-1 truncate">
                    <MapPin className="w-3 h-3" />
                    {(alert as any).equipment?.location}
                  </div>
                </div>

                <Link
                  href={`/equipment/${alert.equipment_id}`}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-primary-600 uppercase tracking-wider group-hover:translate-x-1 transition-transform"
                >
                  Diagnostic complet
                  <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-12 px-4 bg-secondary-50 rounded-3xl border border-dashed border-secondary-200">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Bell className="w-6 h-6 text-secondary-300" />
          </div>
          <p className="text-sm font-bold text-secondary-900">Aucune alerte</p>
          <p className="text-xs text-secondary-500 mt-1">Vos systèmes sont sains.</p>
        </div>
      )}
    </div>
  )
}