'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { SensorData } from '@/lib/types'

interface SensorDataWithEquipment extends SensorData {
  equipment: {
    name: string
    type: string
  }
}

export default function SensorDataPanel() {
  const [sensorData, setSensorData] = useState<SensorDataWithEquipment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSensorData = async () => {
      const { data, error } = await supabase
        .from('sensor_data')
        .select('*, equipment(name, type)')
        .order('timestamp', { ascending: false })
        .limit(20)

      if (error) {
        console.error('Error fetching sensor data:', error)
      } else {
        setSensorData(data || [])
      }
      setLoading(false)
    }

    fetchSensorData()

    // Abonnement temps réel aux nouvelles données de capteurs
    const subscription = supabase
      .channel('sensor_data')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'sensor_data' },
        async (payload) => {
          // Récupérer le nom de l'équipement pour la nouvelle donnée
          const { data: equipment } = await supabase
            .from('equipment')
            .select('name, type')
            .eq('id', payload.new.equipment_id)
            .single()

          const newData = {
            ...payload.new,
            equipment: equipment || { name: 'Inconnu', type: 'Inconnu' }
          } as SensorDataWithEquipment

          setSensorData(prev => [newData, ...prev.slice(0, 19)])
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const getStatusColor = (value: number, type: string) => {
    switch (type) {
      case 'temperature':
        return value > 80 ? 'text-red-600' : value > 70 ? 'text-yellow-600' : 'text-green-600'
      case 'vibration':
        return value > 5 ? 'text-red-600' : value > 3 ? 'text-yellow-600' : 'text-green-600'
      case 'pressure':
        return value > 150 ? 'text-red-600' : value > 120 ? 'text-yellow-600' : 'text-green-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusIcon = (value: number, type: string) => {
    switch (type) {
      case 'temperature':
        return value > 80 ? '🔥' : value > 70 ? '🌡️' : '❄️'
      case 'vibration':
        return value > 5 ? '📳' : value > 3 ? '📈' : '📉'
      case 'pressure':
        return value > 150 ? '💥' : value > 120 ? '⚠️' : '✔️'
      default:
        return '📊'
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Données des Capteurs</h2>
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="p-3 border rounded-lg">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map(j => (
                  <div key={j} className="h-3 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Données des Capteurs en Temps Réel</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span>En direct</span>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {sensorData.map((data) => (
          <div key={data.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-gray-900">{data.equipment.name}</h3>
                <p className="text-sm text-gray-600">{data.equipment.type}</p>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-500">
                  {new Date(data.timestamp).toLocaleTimeString('fr-FR')}
                </div>
                <div className="text-xs text-gray-400">
                  {new Date(data.timestamp).toLocaleDateString('fr-FR')}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
              <div className="text-center p-2 bg-gray-50 rounded">
                <div className="text-lg">{getStatusIcon(data.temperature, 'temperature')}</div>
                <div className={`font-medium ${getStatusColor(data.temperature, 'temperature')}`}>
                  {data.temperature}°C
                </div>
                <div className="text-xs text-gray-500">Temp</div>
              </div>

              <div className="text-center p-2 bg-gray-50 rounded">
                <div className="text-lg">{getStatusIcon(data.vibration, 'vibration')}</div>
                <div className={`font-medium ${getStatusColor(data.vibration, 'vibration')}`}>
                  {data.vibration} mm/s
                </div>
                <div className="text-xs text-gray-500">Vibration</div>
              </div>

              <div className="text-center p-2 bg-gray-50 rounded">
                <div className="text-lg">{getStatusIcon(data.pressure, 'pressure')}</div>
                <div className={`font-medium ${getStatusColor(data.pressure, 'pressure')}`}>
                  {data.pressure} bar
                </div>
                <div className="text-xs text-gray-500">Pression</div>
              </div>

              <div className="text-center p-2 bg-gray-50 rounded">
                <div className="text-lg">⚡</div>
                <div className="font-medium text-blue-600">{data.voltage} V</div>
                <div className="text-xs text-gray-500">Tension</div>
              </div>

              <div className="text-center p-2 bg-gray-50 rounded">
                <div className="text-lg">🔄</div>
                <div className="font-medium text-purple-600">{data.rotation_speed} RPM</div>
                <div className="text-xs text-gray-500">Vitesse</div>
              </div>
            </div>
          </div>
        ))}

        {sensorData.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">📊</div>
            <p>Aucune donnée de capteur</p>
            <p className="text-sm mt-1">Les données apparaîtront ici en temps réel</p>
          </div>
        )}
      </div>
    </div>
  )
}