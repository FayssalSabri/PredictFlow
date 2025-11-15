'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Prediction } from '@/lib/types'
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

    // Abonnement aux nouvelles prédictions en temps réel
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

  const getAlertIcon = (level: string) => {
    switch (level) {
      case 'high': return '🔴'
      case 'medium': return '🟡'
      case 'low': return '🔵'
      default: return '⚪'
    }
  }

  const getAlertColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-50 border-red-200 text-red-800'
      case 'medium': return 'bg-yellow-50 border-yellow-200 text-yellow-800'
      case 'low': return 'bg-blue-50 border-blue-200 text-blue-800'
      default: return 'bg-gray-50 border-gray-200 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Alertes en Temps Réel</h2>
        <div className="animate-pulse space-y-3">
          {[1, 2].map(i => (
            <div key={i} className="p-3 border rounded-lg">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Alertes en Temps Réel</h2>
        {alerts.length > 0 && (
          <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
            {alerts.length} alerte(s)
          </span>
        )}
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {alerts.map((alert) => (
          <div 
            key={alert.id} 
            className={`p-4 border rounded-lg ${getAlertColor(alert.alert_level)} transition-all hover:shadow-md`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-lg">{getAlertIcon(alert.alert_level)}</span>
                  <h3 className="font-semibold">
                    {(alert as any).equipment?.name || 'Équipement inconnu'}
                  </h3>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="font-medium">Probabilité:</span>
                    <span className="ml-2">{(alert.failure_probability * 100).toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="font-medium">Confiance:</span>
                    <span className="ml-2">{(alert.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="col-span-2">
                    <span className="font-medium">Prédiction:</span>
                    <span className="ml-2">
                      {new Date(alert.predicted_failure_time).toLocaleString('fr-FR')}
                    </span>
                  </div>
                </div>

                {(alert as any).equipment?.location && (
                  <p className="text-xs mt-2 opacity-75">
                    📍 {(alert as any).equipment.location}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}

        {alerts.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">✅</div>
            <p>Aucune alerte active</p>
            <p className="text-sm mt-1">Tous les équipements fonctionnent normalement</p>
          </div>
        )}
      </div>
    </div>
  )
}