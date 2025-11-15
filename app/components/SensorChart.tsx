'use client'
import { useState } from 'react'
import { SensorData } from '@/lib/types'

interface SensorChartProps {
  sensorData: SensorData[]
}

type ChartType = 'temperature' | 'vibration' | 'pressure' | 'voltage' | 'rotation'

export default function SensorChart({ sensorData = [] }: SensorChartProps) {
  const [selectedChart, setSelectedChart] = useState<ChartType>('temperature')
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('24h')

  const filteredData = sensorData.slice(0, 20) // Limiter pour la démo

  const getChartData = () => {
    return filteredData.map(data => ({
      time: new Date(data.timestamp).toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      value: data[selectedChart] as number,
      fullTime: new Date(data.timestamp).toLocaleString('fr-FR')
    }))
  }

  const getChartConfig = (type: ChartType) => {
    const configs = {
      temperature: {
        label: 'Température',
        unit: '°C',
        color: 'bg-red-500',
        gradient: 'from-red-500 to-orange-500'
      },
      vibration: {
        label: 'Vibration',
        unit: 'mm/s',
        color: 'bg-blue-500',
        gradient: 'from-blue-500 to-cyan-500'
      },
      pressure: {
        label: 'Pression',
        unit: 'bar',
        color: 'bg-green-500',
        gradient: 'from-green-500 to-emerald-500'
      },
      voltage: {
        label: 'Tension',
        unit: 'V',
        color: 'bg-purple-500',
        gradient: 'from-purple-500 to-pink-500'
      },
      rotation: {
        label: 'Vitesse',
        unit: 'RPM',
        color: 'bg-yellow-500',
        gradient: 'from-yellow-500 to-amber-500'
      }
    }
    return configs[type]
  }

  const chartData = getChartData()
  const config = getChartConfig(selectedChart)
  const maxValue = chartData.length > 0 ? Math.max(...chartData.map(d => d.value)) : 0
  const minValue = chartData.length > 0 ? Math.min(...chartData.map(d => d.value)) : 0
  const currentValue = chartData[0]?.value || 0

  if (sensorData.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4">📊</div>
        <p className="text-lg">Aucune donnée de capteur disponible</p>
        <p className="text-sm mt-1">
          Les données des capteurs apparaîtront ici une fois disponibles
        </p>
      </div>
    )
  }
  return (
    <div className="space-y-6">
      {/* En-tête du graphique */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Données des Capteurs</h3>
          <p className="text-gray-600 text-sm">
            Visualisation en temps réel des mesures
          </p>
        </div>
        
        <div className="flex space-x-2">
          {(['1h', '6h', '24h', '7d'] as const).map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1 rounded text-sm ${
                timeRange === range
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Sélection du type de graphique */}
      <div className="grid grid-cols-5 gap-2">
        {(['temperature', 'vibration', 'pressure', 'voltage', 'rotation'] as ChartType[]).map(type => {
          const typeConfig = getChartConfig(type)
          return (
            <button
              key={type}
              onClick={() => setSelectedChart(type)}
              className={`p-3 rounded-lg border-2 transition-all ${
                selectedChart === type
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="text-center">
                <div className={`w-8 h-8 ${typeConfig.color} rounded-full mx-auto mb-2 flex items-center justify-center`}>
                  <span className="text-white text-sm">
                    {type === 'temperature' ? '🌡️' :
                     type === 'vibration' ? '📳' :
                     type === 'pressure' ? '💥' :
                     type === 'voltage' ? '⚡' : '🔄'}
                  </span>
                </div>
                <div className="text-xs font-medium text-gray-700">{typeConfig.label}</div>
                <div className="text-xs text-gray-500">{currentValue?.toFixed(1)}{typeConfig.unit}</div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Graphique */}
      <div className="bg-white border rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="font-semibold text-gray-900">
              {config.label} - Évolution dans le temps
            </h4>
            <p className="text-sm text-gray-600">
              Dernière valeur: <strong>{currentValue?.toFixed(1)}{config.unit}</strong>
            </p>
          </div>
          <div className="text-right text-sm text-gray-600">
            <div>Max: {maxValue.toFixed(1)}{config.unit}</div>
            <div>Min: {minValue.toFixed(1)}{config.unit}</div>
          </div>
        </div>

        {/* Graphique en barres simple */}
        <div className="h-64 flex items-end space-x-1 pt-4">
          {chartData.slice().reverse().map((data, index) => {
            const percentage = ((data.value - minValue) / (maxValue - minValue || 1)) * 100
            return (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div
                  className={`w-full bg-gradient-to-t ${config.gradient} rounded-t transition-all hover:opacity-80`}
                  style={{ height: `${Math.max(percentage * 0.8, 10)}%` }}
                  title={`${data.value}${config.unit} - ${data.fullTime}`}
                />
                {index % 5 === 0 && (
                  <div className="text-xs text-gray-500 mt-1 rotate-45 origin-left">
                    {data.time}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Légende */}
        <div className="flex justify-between items-center mt-4 pt-4 border-t">
          <div className="text-xs text-gray-500">
            {chartData.length} points de données affichés
          </div>
          <div className="flex items-center space-x-4 text-xs text-gray-500">
            <div className="flex items-center space-x-1">
              <div className={`w-3 h-3 ${config.color} rounded`}></div>
              <span>{config.label}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tableau des données récentes */}
      <div className="bg-white border rounded-lg overflow-hidden">
        <div className="p-4 border-b">
          <h4 className="font-semibold">Données récentes</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Horodatage
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Température
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Vibration
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Pression
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Tension
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Vitesse
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredData.slice(0, 10).map((data, index) => (
                <tr key={data.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {new Date(data.timestamp).toLocaleString('fr-FR')}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`font-medium ${
                      data.temperature > 80 ? 'text-red-600' : 
                      data.temperature > 70 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {data.temperature}°C
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`font-medium ${
                      data.vibration > 5 ? 'text-red-600' : 
                      data.vibration > 3 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {data.vibration} mm/s
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`font-medium ${
                      data.pressure > 150 ? 'text-red-600' : 
                      data.pressure > 120 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {data.pressure} bar
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className="font-medium text-blue-600">
                      {data.voltage} V
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className="font-medium text-purple-600">
                      {data.rotation_speed} RPM
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}