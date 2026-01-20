'use client'
import { useState, useEffect } from 'react'
import { PredictionService } from '@/lib/predictionService'
import { supabase } from '@/lib/supabase'
import {
    Zap,
    ShieldCheck,
    AlertTriangle,
    Activity,
    Settings2,
    RefreshCcw,
    ChevronRight,
    Gauge,
    Thermometer,
    Waves,
    Timer
} from 'lucide-react'

interface Equipment {
    id: string
    name: string
    type: string
}

export default function PredictiveSimulator() {
    const [result, setResult] = useState<any>(null)
    const [loading, setLoading] = useState(false)
    const [modelStatus, setModelStatus] = useState<any>(null)
    const [equipment, setEquipment] = useState<Equipment[]>([])
    const [selectedEquipment, setSelectedEquipment] = useState<string>('')
    const [testData, setTestData] = useState({
        temperature: 72.5,
        vibration: 3.2,
        pressure: 115.0,
        rotation_speed: 2800,
        voltage: 382.0
    })

    useEffect(() => {
        const loadEquipment = async () => {
            const { data } = await supabase
                .from('equipment')
                .select('id, name, type')
                .order('name')

            if (data && data.length > 0) {
                setEquipment(data)
                setSelectedEquipment(data[0].id)
            }
        }

        loadEquipment()
        checkModelStatus()
    }, [])

    const checkModelStatus = async () => {
        try {
            const status = await PredictionService.getModelStatus()
            setModelStatus(status)
        } catch (error) {
            setModelStatus({ error: 'Système hors-ligne' })
        }
    }

    const runSimulation = async () => {
        if (!selectedEquipment) return
        setLoading(true)
        setResult(null)

        try {
            const prediction = await PredictionService.generatePrediction(selectedEquipment, testData)
            setResult({ success: true, prediction })
        } catch (error) {
            setResult({ error: 'Échec de l\'analyse sensorielle' })
        } finally {
            setLoading(false)
        }
    }

    const applyPreset = (type: 'nominal' | 'warning' | 'critical') => {
        const presets = {
            nominal: { temperature: 68.2, vibration: 1.5, pressure: 110.0, rotation_speed: 2400, voltage: 380.0 },
            warning: { temperature: 84.5, vibration: 5.8, pressure: 135.5, rotation_speed: 3100, voltage: 395.0 },
            critical: { temperature: 96.0, vibration: 9.2, pressure: 158.0, rotation_speed: 3650, voltage: 412.0 }
        }
        setTestData(presets[type])
    }

    return (
        <div className="space-y-8">
            {/* Simulation Master Control */}
            <div className="flex flex-col lg:flex-row gap-8">

                {/* Input Panel */}
                <div className="flex-1 space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-secondary-400 uppercase tracking-widest flex items-center gap-2">
                            <Settings2 className="w-4 h-4" />
                            Configuration des Capteurs
                        </h3>
                        <div className="flex gap-2">
                            <button onClick={() => applyPreset('nominal')} className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-success/10 text-success hover:bg-success/20 transition-colors">Nominal</button>
                            <button onClick={() => applyPreset('warning')} className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-warning/10 text-warning hover:bg-warning/20 transition-colors">Dérive</button>
                            <button onClick={() => applyPreset('critical')} className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors">Critique</button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                        <SensorSlider
                            label="Température"
                            value={testData.temperature}
                            unit="°C"
                            min={40} max={120}
                            icon={<Thermometer className="w-3.5 h-3.5" />}
                            onChange={(v) => setTestData({ ...testData, temperature: v })}
                        />
                        <SensorSlider
                            label="Vibrations"
                            value={testData.vibration}
                            unit="mm/s"
                            min={0} max={15}
                            icon={<Waves className="w-3.5 h-3.5" />}
                            onChange={(v) => setTestData({ ...testData, vibration: v })}
                        />
                        <SensorSlider
                            label="Pression"
                            value={testData.pressure}
                            unit="bar"
                            min={80} max={200}
                            icon={<Activity className="w-3.5 h-3.5" />}
                            onChange={(v) => setTestData({ ...testData, pressure: v })}
                        />
                        <SensorSlider
                            label="Vitesse"
                            value={testData.rotation_speed}
                            unit="RPM"
                            min={1000} max={4500}
                            icon={<Timer className="w-3.5 h-3.5" />}
                            onChange={(v) => setTestData({ ...testData, rotation_speed: v })}
                        />
                    </div>

                    <div className="pt-4 flex items-center gap-4">
                        <select
                            value={selectedEquipment}
                            onChange={(e) => setSelectedEquipment(e.target.value)}
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:ring-2 focus:ring-primary-500/50 transition-all font-medium"
                        >
                            {equipment.map((eq) => (
                                <option key={eq.id} value={eq.id} className="bg-secondary-900">
                                    {eq.name}
                                </option>
                            ))}
                        </select>

                        <button
                            onClick={runSimulation}
                            disabled={loading}
                            className="bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-primary-900/20 active:scale-95 whitespace-nowrap"
                        >
                            {loading ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                            Lancer Diagnostic
                        </button>
                    </div>
                </div>

                {/* Real-time result visualizer */}
                <div className="w-full lg:w-80 bg-white/5 rounded-3xl p-6 border border-white/10 flex flex-col justify-center items-center text-center relative overflow-hidden group">
                    {!result && !loading && (
                        <div className="opacity-40 space-y-4">
                            <div className="w-20 h-20 rounded-full border-4 border-dashed border-white/20 mx-auto flex items-center justify-center">
                                <Gauge className="w-8 h-8 text-white" />
                            </div>
                            <p className="text-xs font-bold text-secondary-400 uppercase tracking-widest">En attente d'entrée</p>
                        </div>
                    )}

                    {loading && (
                        <div className="space-y-4">
                            <div className="w-20 h-20 rounded-full border-4 border-t-primary-500 border-white/5 animate-spin mx-auto" />
                            <p className="text-xs font-bold text-primary-400 uppercase tracking-widest animate-pulse">Analyse Neuronale...</p>
                        </div>
                    )}

                    {result && !loading && (
                        <div className="w-full animate-in fade-in zoom-in duration-500">
                            <div className={`text-4xl font-display font-bold mb-1 ${result.prediction.alertLevel === 'high' ? 'text-danger' :
                                result.prediction.alertLevel === 'medium' ? 'text-warning' : 'text-success'
                                }`}>
                                {(result.prediction.failureProbability * 100).toFixed(0)}%
                            </div>
                            <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest mb-6">Risque d'Anomalie</p>

                            <div className="space-y-4 w-full text-left">
                                <ResultMeta label="Confiance" value={`${(result.prediction.confidence * 100).toFixed(0)}%`} icon={<ShieldCheck className="w-3.5 h-3.5" />} />
                                <ResultMeta
                                    label="Criticité"
                                    value={result.prediction.alertLevel === 'high' ? 'Élevée' : result.prediction.alertLevel === 'medium' ? 'Modérée' : 'Nominale'}
                                    icon={<AlertTriangle className="w-3.5 h-3.5" />}
                                />
                            </div>

                            <div className="mt-8 pt-6 border-t border-white/5 w-full">
                                <button className="w-full py-2 bg-white/5 hover:bg-white/10 text-white font-bold text-[10px] uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 transition-colors">
                                    Rapport Complet <ChevronRight className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

function SensorSlider({ label, value, unit, min, max, icon, onChange }: {
    label: string,
    value: number,
    unit: string,
    min: number,
    max: number,
    icon: React.ReactNode,
    onChange: (v: number) => void
}) {
    return (
        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-secondary-400 uppercase tracking-widest flex items-center gap-1.5 leading-none">
                    {icon}
                    {label}
                </label>
                <span className="text-sm font-mono font-bold text-white leading-none">{value.toFixed(1)} {unit}</span>
            </div>
            <input
                type="range"
                min={min} max={max} step={0.1}
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-primary-500 hover:accent-primary-400 transition-all"
            />
        </div>
    )
}

function ResultMeta({ label, value, icon }: any) {
    return (
        <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/5 border border-white/5">
            <span className="text-secondary-400 flex items-center gap-2 font-semibold">
                {icon}
                {label}
            </span>
            <span className="text-white font-bold">{value}</span>
        </div>
    )
}
