'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import {
    LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
    ReferenceLine, ReferenceArea
} from 'recharts'
import { Activity, BarChart3, PieChart as PieIcon, LineChart as LineIcon, Beaker } from 'lucide-react'
import { useSimulation } from '../contexts/SimulationContext'

export default function HealthAnalytics() {
    const { isSimulating } = useSimulation()
    const [sensorHistory, setSensorHistory] = useState<any[]>([])
    const [statusDistribution, setStatusDistribution] = useState<any[]>([])
    const [equipmentList, setEquipmentList] = useState<any[]>([])
    const [selectedEquipId, setSelectedEquipId] = useState<string>('all')
    const [visibleMetrics, setVisibleMetrics] = useState({ temp: true, vib: true })
    const [loading, setLoading] = useState(true)
    const [lastRefresh, setLastRefresh] = useState(new Date())
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const fetchData = async () => {
        // 1. Fetch equipment list for dropdown
        const { data: equips } = await supabase
            .from('equipment')
            .select('id, name')
            .order('name')

        if (equips) setEquipmentList(equips)

        // 2. Fetch sensor data history
        let query = supabase
            .from('sensor_data')
            .select('timestamp, temperature, vibration, pressure')
            .order('timestamp', { ascending: true })
            .limit(32)

        if (selectedEquipId !== 'all') {
            query = query.eq('equipment_id', selectedEquipId)
        }

        const { data: sensorData } = await query

        if (sensorData) {
            const formattedData = sensorData.map((d, index) => {
                // If simulating, add a progressive drift towards thresholds for the last few points
                let driftTemp = 0
                let driftVib = 0

                if (isSimulating && index > sensorData.length - 10) {
                    driftTemp = (index - (sensorData.length - 10)) * 4 // Rapid rise
                    driftVib = (index - (sensorData.length - 10)) * 0.3
                }

                return {
                    time: new Date(d.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
                    temp: d.temperature + driftTemp,
                    tempMax: null,
                    tempMin: null,
                    vib: d.vibration + driftVib,
                    vibMax: null,
                    vibMin: null,
                    pres: d.pressure,
                    isPredicted: false
                }
            })

            // 4. Add Mock Prediction (next 4 steps)
            if (formattedData.length > 0) {
                const lastPoint = formattedData[formattedData.length - 1]
                const lastTime = new Date(sensorData[sensorData.length - 1].timestamp)

                for (let i = 1; i <= 4; i++) {
                    const futureTime = new Date(lastTime.getTime() + i * 5 * 60000) // +5 mins

                    // Prediction also follows the simulation drift
                    const predictionDriftTemp = isSimulating ? i * 5 : (Math.random() * 2 - 0.5)
                    const predictionDriftVib = isSimulating ? i * 0.4 : (Math.random() * 0.4 - 0.1)

                    const nextTemp = lastPoint.temp + predictionDriftTemp
                    const nextVib = lastPoint.vib + predictionDriftVib

                    // Confidence Halo: wider range as we go further into the future
                    const uncertaintyFactor = i * 1.5 // increases margin of error

                    formattedData.push({
                        time: futureTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
                        temp: nextTemp,
                        tempMax: nextTemp + uncertaintyFactor,
                        tempMin: nextTemp - uncertaintyFactor,
                        vib: nextVib,
                        vibMax: nextVib + (uncertaintyFactor * 0.15),
                        vibMin: nextVib - (uncertaintyFactor * 0.15),
                        pres: lastPoint.pres,
                        isPredicted: true
                    })
                }
            }
            setSensorHistory(formattedData)
        }

        // 3. Fetch equipment status distribution
        const { data: equipData } = await supabase
            .from('equipment')
            .select('status')

        if (equipData) {
            let counts = equipData.reduce((acc: any, curr: any) => {
                acc[curr.status] = (acc[curr.status] || 0) + 1
                return acc
            }, {})

            // If simulating, move some operational to maintenance/danger
            if (isSimulating) {
                const shift = Math.min(counts['operational'] || 0, 2)
                counts['operational'] = (counts['operational'] || 0) - shift
                counts['danger'] = (counts['danger'] || 0) + shift
            }

            setStatusDistribution([
                { name: 'Opérationnel', value: counts['operational'] || 0, color: '#10b981' },
                { name: 'Maintenance', value: counts['maintenance'] || 0, color: '#f59e0b' },
                { name: 'Danger', value: counts['danger'] || 0, color: '#ef4444' }
            ])
        }
        setLoading(false)
        setLastRefresh(new Date())
    }

    useEffect(() => {
        fetchData()

        // Auto-refresh every 30 seconds
        const interval = setInterval(fetchData, 30000)
        return () => clearInterval(interval)
    }, [selectedEquipId])

    if (loading && sensorHistory.length === 0) {
        return (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 card-premium h-80 animate-pulse bg-secondary-50" />
                <div className="card-premium h-80 animate-pulse bg-secondary-50" />
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sensor Trends Chart */}
            <div className="lg:col-span-2 card-premium p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-secondary-100">
                    <div className="space-y-1">
                        <h3 className="text-lg font-display font-bold text-secondary-900 flex items-center gap-2">
                            <LineIcon className="w-5 h-5 text-primary-500" />
                            Analyse Télémétrique
                        </h3>
                        <div className="flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${isSimulating ? 'bg-danger' : 'bg-success'}`} />
                            <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest">
                                {isSimulating ? 'Simulation' : 'Live'} • MàJ {lastRefresh.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {isSimulating && (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-danger/5 border border-danger/20 rounded-xl text-danger text-[10px] font-black uppercase tracking-widest animate-pulse">
                                <Beaker className="w-3.5 h-3.5" />
                                Anomalie Détectée
                            </div>
                        )}
                        {/* Equipment Filter */}
                        <select
                            value={selectedEquipId}
                            onChange={(e) => setSelectedEquipId(e.target.value)}
                            className="text-xs font-bold text-secondary-600 bg-secondary-50 border border-secondary-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500/20 transition-all cursor-pointer"
                        >
                            <option value="all">Tous les actifs</option>
                            {equipmentList.map(eq => (
                                <option key={eq.id} value={eq.id}>{eq.name}</option>
                            ))}
                        </select>

                        {/* Metric Toggles */}
                        <div className="flex bg-secondary-50 p-1 rounded-xl border border-secondary-200">
                            <button
                                onClick={() => setVisibleMetrics(v => ({ ...v, temp: !v.temp }))}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${visibleMetrics.temp ? 'bg-white text-primary-600 shadow-sm' : 'text-secondary-400 hover:text-secondary-600'}`}
                            >
                                Temp
                            </button>
                            <button
                                onClick={() => setVisibleMetrics(v => ({ ...v, vib: !v.vib }))}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${visibleMetrics.vib ? 'bg-white text-secondary-900 shadow-sm' : 'text-secondary-400 hover:text-secondary-600'}`}
                            >
                                Vib
                            </button>
                        </div>
                    </div>
                </div>

                <div className="h-64">
                    {mounted && (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={sensorHistory}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="time"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }}
                                />
                                <Tooltip
                                    content={({ active, payload, label }) => {
                                        if (active && payload && payload.length) {
                                            const isPredicted = payload[0].payload.isPredicted
                                            return (
                                                <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-secondary-200 shadow-xl p-4 min-w-[160px]">
                                                    <div className="flex items-center justify-between mb-3">
                                                        <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest">{label}</span>
                                                        {isPredicted && (
                                                            <span className="px-2 py-0.5 bg-primary-100 text-primary-600 text-[8px] font-black uppercase tracking-tighter rounded-full border border-primary-200">Prédiction</span>
                                                        )}
                                                    </div>
                                                    <div className="space-y-2">
                                                        {payload.map((p: any, i: number) => (
                                                            <div key={i} className="flex items-center justify-between gap-4">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                                                                    <span className="text-xs font-medium text-secondary-600">{p.name}</span>
                                                                </div>
                                                                <span className="text-sm font-bold text-secondary-900">{p.value.toFixed(1)}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )
                                        }
                                        return null
                                    }}
                                />
                                <Legend
                                    verticalAlign="top"
                                    align="right"
                                    iconType="circle"
                                    wrapperStyle={{ paddingBottom: '20px', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                                />

                                {/* Threshold Lines */}
                                {visibleMetrics.temp && (
                                    <ReferenceLine
                                        y={80}
                                        stroke="#ef4444"
                                        strokeDasharray="3 3"
                                        label={{ position: 'right', value: 'Seuil Critique Temp', fill: '#ef4444', fontSize: 8, fontWeight: 'bold' }}
                                    />
                                )}
                                {visibleMetrics.vib && (
                                    <ReferenceLine
                                        y={4.5}
                                        stroke="#f59e0b"
                                        strokeDasharray="3 3"
                                        label={{ position: 'right', value: 'Seuil Alerte Vib', fill: '#f59e0b', fontSize: 8, fontWeight: 'bold' }}
                                    />
                                )}

                                {visibleMetrics.temp && (
                                    <>
                                        <Area
                                            type="monotone"
                                            data={sensorHistory.filter((d, i) => d.isPredicted || i === sensorHistory.findIndex(x => x.isPredicted) - 1)}
                                            dataKey={(d) => [d.tempMin, d.tempMax]}
                                            stroke="none"
                                            fill="#6366f1"
                                            fillOpacity={0.1}
                                            legendType="none"
                                        />
                                        <Line
                                            type="monotone"
                                            data={sensorHistory.filter(d => !d.isPredicted || d === sensorHistory[sensorHistory.findIndex(x => x.isPredicted) - 1])}
                                            dataKey="temp"
                                            name="Température (°C)"
                                            stroke="#6366f1"
                                            strokeWidth={3}
                                            dot={false}
                                            activeDot={{ r: 6, strokeWidth: 0 }}
                                        />
                                        <Line
                                            type="monotone"
                                            data={sensorHistory.filter((d, i) => d.isPredicted || i === sensorHistory.findIndex(x => x.isPredicted) - 1)}
                                            dataKey="temp"
                                            name="Projection Temp"
                                            stroke="#6366f1"
                                            strokeWidth={3}
                                            strokeDasharray="5 5"
                                            dot={false}
                                            legendType="none"
                                        />
                                    </>
                                )}
                                {visibleMetrics.vib && (
                                    <>
                                        <Area
                                            type="monotone"
                                            data={sensorHistory.filter((d, i) => d.isPredicted || i === sensorHistory.findIndex(x => x.isPredicted) - 1)}
                                            dataKey={(d) => [d.vibMin, d.vibMax]}
                                            stroke="none"
                                            fill="#ec4899"
                                            fillOpacity={0.1}
                                            legendType="none"
                                        />
                                        <Line
                                            type="monotone"
                                            data={sensorHistory.filter(d => !d.isPredicted || d === sensorHistory[sensorHistory.findIndex(x => x.isPredicted) - 1])}
                                            dataKey="vib"
                                            name="Vibration (mm/s)"
                                            stroke="#ec4899"
                                            strokeWidth={3}
                                            dot={false}
                                            activeDot={{ r: 6, strokeWidth: 0 }}
                                        />
                                        <Line
                                            type="monotone"
                                            data={sensorHistory.filter((d, i) => d.isPredicted || i === sensorHistory.findIndex(x => x.isPredicted) - 1)}
                                            dataKey="vib"
                                            name="Projection Vib"
                                            stroke="#ec4899"
                                            strokeWidth={3}
                                            strokeDasharray="5 5"
                                            dot={false}
                                            legendType="none"
                                        />
                                    </>
                                )}
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {/* Status Distribution Chart */}
            <div className="card-premium p-6 flex flex-col">
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-secondary-100">
                    <h3 className="text-lg font-display font-bold text-secondary-900 flex items-center gap-2">
                        <PieIcon className="w-5 h-5 text-primary-500" />
                        Santé Globale
                    </h3>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="h-56 w-full relative">
                        {mounted && (
                            <>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={statusDistribution}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={65}
                                            outerRadius={85}
                                            paddingAngle={8}
                                            dataKey="value"
                                            strokeWidth={0}
                                        >
                                            {statusDistribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                                    <p className="text-3xl font-display font-bold text-secondary-900">
                                        {statusDistribution.reduce((a, b) => a + b.value, 0)}
                                    </p>
                                    <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest leading-tight">Actifs<br />Analysés</p>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="w-full grid grid-cols-3 gap-2 mt-4">
                        {statusDistribution.map((status, i) => (
                            <div key={i} className="text-center p-2 rounded-xl bg-secondary-50/50 border border-secondary-100">
                                <p className="text-xs font-bold text-secondary-900">{status.value}</p>
                                <p className="text-[8px] font-bold text-secondary-400 uppercase tracking-tighter truncate">{status.name}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
