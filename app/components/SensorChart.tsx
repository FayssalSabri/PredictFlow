'use client'
import { useState } from 'react'
import { SensorData } from '@/lib/types'
import {
  BarChart3,
  Activity,
  Clock,
  Thermometer,
  Waves,
  Zap,
  Timer,
  ChevronDown
} from 'lucide-react'

interface SensorChartProps {
  sensorData: SensorData[]
}

type ChartType = 'temperature' | 'vibration' | 'pressure' | 'voltage' | 'rotation_speed'

export default function SensorChart({ sensorData = [] }: SensorChartProps) {
  const [selectedChart, setSelectedChart] = useState<ChartType>('temperature')
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('24h')

  const filteredData = sensorData.slice(0, 20)

  const getChartData = () => {
    return filteredData.map(data => ({
      time: new Date(data.timestamp).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      value: data[selectedChart],
      fullTime: new Date(data.timestamp).toLocaleString('fr-FR')
    }))
  }

  const getChartConfig = (type: ChartType) => {
    const configs = {
      temperature: { label: 'Température', unit: '°C', color: 'bg-danger', icon: <Thermometer className="w-4 h-4" />, gradient: 'from-danger to-orange-500' },
      vibration: { label: 'Vibration', unit: 'mm/s', color: 'bg-primary-500', icon: <Waves className="w-4 h-4" />, gradient: 'from-primary-500 to-cyan-500' },
      pressure: { label: 'Pression', unit: 'bar', color: 'bg-success', icon: <Activity className="w-4 h-4" />, gradient: 'from-success to-emerald-500' },
      voltage: { label: 'Tension', unit: 'V', color: 'bg-purple-500', icon: <Zap className="w-4 h-4" />, gradient: 'from-purple-500 to-pink-500' },
      rotation_speed: { label: 'Vitesse', unit: 'RPM', color: 'bg-warning', icon: <Timer className="w-4 h-4" />, gradient: 'from-warning to-amber-500' }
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
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-4 bg-white rounded-3xl border border-dashed border-secondary-200 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-secondary-50 flex items-center justify-center text-secondary-400 border border-secondary-100">
          <BarChart3 className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-secondary-900 font-display">Télémétrie Indisponible</h3>
          <p className="text-secondary-500 text-sm font-medium">En attente de réception des flux sensoriels.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">

      {/* Metric Selectors Header */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 w-full xl:w-auto">
          {(['temperature', 'vibration', 'pressure', 'voltage', 'rotation_speed'] as ChartType[]).map(type => {
            const typeConfig = getChartConfig(type)
            const isSelected = selectedChart === type
            return (
              <button
                key={type}
                onClick={() => setSelectedChart(type)}
                className={`p-4 rounded-2xl border transition-all text-left group min-w-[140px] flex-1 ${isSelected
                    ? 'bg-white border-primary-100 shadow-lg ring-1 ring-primary-50'
                    : 'bg-white/60 border-secondary-100 hover:border-secondary-200'
                  }`}
              >
                <div className={`w-8 h-8 rounded-lg inline-flex items-center justify-center mb-4 transition-all ${isSelected ? `${typeConfig.color} text-white shadow-md` : 'bg-secondary-50 text-secondary-400 group-hover:bg-secondary-100'
                  }`}>
                  {typeConfig.icon}
                </div>
                <div className="text-[10px] uppercase tracking-widest font-bold text-secondary-500 mb-1 leading-none">{typeConfig.label}</div>
                <div className="text-lg font-bold font-display text-secondary-900 leading-none">{sensorData[0][type].toFixed(isSelected ? 1 : 0)}<span className="text-[10px] ml-1 text-secondary-400 font-medium">{typeConfig.unit}</span></div>
              </button>
            )
          })}
        </div>

        <div className="flex bg-secondary-100/50 rounded-xl p-1 border border-secondary-200 self-end">
          {(['1h', '6h', '24h', '7d'] as const).map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${timeRange === range
                  ? 'bg-white text-secondary-900 shadow-md'
                  : 'text-secondary-500 hover:text-secondary-900'
                }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Main Graph Card */}
      <div className="card-premium p-8 relative overflow-hidden bg-white shadow-2xl shadow-secondary-900/5 ring-1 ring-secondary-100">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-12 relative z-10">
          <div>
            <h4 className="text-xl font-bold font-display text-secondary-900">{config.label} <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest ml-4 px-2 py-0.5 border border-secondary-100 rounded">Live Stream</span></h4>
            <p className="text-secondary-500 text-xs mt-1.5 flex items-center gap-2 font-medium">
              <Clock className="w-3.5 h-3.5" />
              Intervalle d'échantillonnage optimal • Sync: {new Date().toLocaleTimeString()}
            </p>
          </div>
          <div className="flex gap-3">
            <StatMiniBox label="Pics" value={`${maxValue.toFixed(1)}${config.unit}`} color="text-danger" />
            <StatMiniBox label="Minima" value={`${minValue.toFixed(1)}${config.unit}`} color="text-primary-600" />
          </div>
        </div>

        {/* Visual Data Plot */}
        <div className="h-64 flex items-end gap-1 pt-4 relative z-10 border-b border-secondary-100">
          {chartData.slice().reverse().map((data, index) => {
            const percentage = ((data.value - (minValue * 0.98)) / ((maxValue * 1.02) - (minValue * 0.98) || 1)) * 100
            const height = Math.max(percentage, 5)
            const isAlert = data.value > maxValue * 0.9
            return (
              <div key={index} className="flex-1 flex flex-col items-center group relative h-full justify-end px-[2px]">
                <div
                  className={`w-full rounded-t-sm transition-all duration-700 ${isAlert ? 'bg-danger' : 'bg-primary-500'} opacity-70 group-hover:opacity-100`}
                  style={{ height: `${height}%` }}
                />

                {/* Tooltip */}
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-secondary-900 text-white px-2.5 py-1.5 rounded-lg text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 shadow-xl z-20 whitespace-nowrap pointer-events-none">
                  {data.value.toFixed(1)} {config.unit} • {data.time}
                </div>

                {index % 4 === 0 && (
                  <div className="absolute -bottom-6 text-[9px] font-bold text-secondary-400 uppercase tracking-tight text-center">
                    {data.time}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 p-8 flex flex-col justify-between pointer-events-none opacity-[0.4] mt-12 pb-12">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="w-full border-t border-secondary-50 border-dashed" />
          ))}
        </div>
      </div>

      {/* RAW DATA TABLE */}
      <div className="card-premium overflow-hidden border border-secondary-100 shadow-md">
        <div className="px-6 py-4 bg-secondary-50/50 border-b border-secondary-100 flex justify-between items-center">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-secondary-500">Journal de Télémétrie Haute Résolution</h4>
          <button className="text-[10px] font-bold text-primary-600 hover:text-primary-800 uppercase tracking-widest flex items-center gap-1.5">Vue Expert <ChevronDown className="w-3.5 h-3.5" /></button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-secondary-50">
                <Th>Horodatage</Th>
                <Th>Température</Th>
                <Th>Vibration</Th>
                <Th>Pression</Th>
                <Th>RPM</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {filteredData.map((data) => (
                <tr key={data.id} className="hover:bg-primary-50/30 transition-colors group">
                  <td className="px-6 py-4 text-xs font-mono font-bold text-secondary-500 leading-none">
                    {new Date(data.timestamp).toLocaleString('fr-FR', {
                      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit'
                    })}
                  </td>
                  <td className="px-6 py-4">
                    <ValueBadge value={data.temperature} unit="°C" threshold={80} mid={70} />
                  </td>
                  <td className="px-6 py-4">
                    <ValueBadge value={data.vibration} unit="mm/s" threshold={5} mid={3} />
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold text-secondary-900">{data.pressure} <span className="text-[9px] text-secondary-400 ml-0.5">bar</span></span>
                  </td>
                  <td className="px-6 py-4 text-right pr-12">
                    <span className="text-xs font-bold text-secondary-900">{data.rotation_speed}</span>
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

function StatMiniBox({ label, value, color }: any) {
  return (
    <div className="bg-white border border-secondary-100 px-5 py-2.5 rounded-2xl text-center min-w-[110px] shadow-sm">
      <div className="text-[9px] font-bold text-secondary-400 uppercase tracking-widest mb-1.5 leading-none">{label}</div>
      <div className={`text-sm font-bold font-display leading-none ${color}`}>{value}</div>
    </div>
  )
}

function Th({ children }: any) {
  return (
    <th className="px-6 py-3 text-[10px] font-bold text-secondary-500 uppercase tracking-widest">
      {children}
    </th>
  )
}

function ValueBadge({ value, unit, threshold, mid }: { value: number, unit: string, threshold: number, mid: number }) {
  const isHigh = value > threshold
  const isMid = value > mid
  const color = isHigh ? 'text-danger' : isMid ? 'text-warning' : 'text-success'
  const bgColor = isHigh ? 'bg-danger/10' : isMid ? 'bg-warning/10' : 'bg-success/10'

  return (
    <div className={`inline-flex items-center gap-2 px-2 py-0.5 rounded-full border border-transparent ${bgColor}`}>
      <div className={`w-1.5 h-1.5 rounded-full ${color.replace('text-', 'bg-')} shadow-[0_0_8px_currentColor]`}></div>
      <span className={`text-xs font-bold font-display ${color}`}>
        {value.toFixed(1)} <span className="text-[9px] opacity-60 font-semibold">{unit}</span>
      </span>
    </div>
  )
}