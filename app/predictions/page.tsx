'use client'
import { useState, useEffect, useMemo } from 'react'
import { supabase } from '@/lib/supabase'
import { Prediction } from '@/lib/types'
import Link from 'next/link'
import ProtectedRoute from '../components/ProtectedRoute'
import { SimulationProvider, useSimulation } from '../contexts/SimulationContext'
import SimulationControl from '../components/SimulationControl'
import {
  LineChart,
  AlertTriangle,
  ChevronRight,
  History,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Activity,
  Shield,
  Zap,
  Beaker
} from 'lucide-react'

export default function PredictionsPage() {
  return (
    <SimulationProvider>
      <PredictionsContent />
    </SimulationProvider>
  )
}

function PredictionsContent() {
  const { isSimulating } = useSimulation()
  const [predictions, setPredictions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [riskFilter, setRiskFilter] = useState('all')

  useEffect(() => {
    async function fetchPredictions() {
      const { data, error } = await supabase
        .from('predictions')
        .select('*, equipment(name, type, location)')
        .order('predicted_failure_time', { ascending: true })

      if (!error && data) {
        setPredictions(data)
      }
      setLoading(false)
    }
    fetchPredictions()
  }, [])

  const filteredPredictions = useMemo(() => {
    let result = [...predictions]

    // Inject simulation anomaly if active
    if (isSimulating && result.length > 0) {
      const mockAnomaly = {
        id: 'sim-anomaly',
        equipment_id: result[0].equipment_id,
        equipment: {
          name: 'Compresseur Alpha (Simulated)',
          type: 'Compresseur Haute Pression',
          location: 'Zone B-4'
        },
        predicted_failure_time: new Date(Date.now() + 1000 * 60 * 60 * 2).toISOString(), // 2 hours from now
        failure_probability: 0.94,
        confidence: 0.88,
        alert_level: 'high',
        is_active: true,
        is_simulated: true
      }
      result = [mockAnomaly, ...result]
    }

    return result.filter(p => {
      const matchesSearch = p.equipment?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.equipment?.type.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesRisk = riskFilter === 'all' || p.alert_level === riskFilter
      return matchesSearch && matchesRisk
    })
  }, [predictions, searchQuery, riskFilter, isSimulating])

  const activePredictions = filteredPredictions.filter(p => p.is_active)

  const getTimeRemaining = (predictionTime: string) => {
    const now = new Date()
    const target = new Date(predictionTime)
    const diff = target.getTime() - now.getTime()

    if (diff <= 0) return 'Dépassé'

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

    if (days > 0) return `${days}j ${hours}h`
    if (hours > 0) return `${hours}h`
    return 'Moins d\'1h'
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-secondary-50/50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <nav className="flex mb-2" aria-label="Breadcrumb">
                <ol className="flex items-center space-x-2 text-[10px] font-bold text-secondary-400 uppercase tracking-widest">
                  <li>PredictFlow</li>
                  <li><span className="mx-2 opacity-50">/</span></li>
                  <li className="text-primary-600">Intelligence</li>
                  <li><span className="mx-2 opacity-50">/</span></li>
                  <li className="text-primary-600">Prédictions</li>
                </ol>
              </nav>
              <h1 className="text-3xl font-display font-bold text-secondary-900 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100/50">
                  <LineChart className="w-5 h-5" />
                </div>
                Analyse Prédictive
              </h1>
              <p className="text-secondary-500 mt-1 text-sm font-medium">Surveillance continue des actifs critiques • Précision {isSimulating ? '82.1%' : '94.2%'}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
              <SimulationControl />

              <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-secondary-200 shadow-sm">
                <select
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value)}
                  className="bg-transparent text-[10px] font-bold uppercase tracking-wider text-secondary-600 px-3 py-1.5 outline-none cursor-pointer"
                >
                  <option value="all">Tous les risques</option>
                  <option value="high">Risque Élevé</option>
                  <option value="medium">Risque Modéré</option>
                  <option value="low">Risque Faible</option>
                </select>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
                <input
                  type="text"
                  placeholder="Filtrer un équipement..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2.5 bg-white border border-secondary-200 rounded-xl text-sm outline-none w-48 sm:w-64 focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm font-medium"
                />
              </div>
            </div>
          </div>

          {/* Core Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <PredictionStat label="Analyses Totales" value={predictions.length} icon={LineChart} color="primary" />
            <PredictionStat
              label="Alertes Actives"
              value={activePredictions.length}
              icon={AlertTriangle}
              color="danger"
              active={activePredictions.length > 0}
            />
            <PredictionStat label="Fiabilité Modèle" value={isSimulating ? '78.4%' : '92.4%'} icon={CheckCircle2} color="success" />
            <PredictionStat label="Délai Moyen" value={isSimulating ? '2.1j' : '4.2j'} icon={Clock} color="warning" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Active Risks */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-display font-bold text-secondary-900">Risques Prioritaires</h2>
                <span className="px-2.5 py-1 bg-danger/10 text-danger text-[10px] font-bold uppercase tracking-wider rounded-lg border border-danger/20">Action Requise</span>
              </div>

              {activePredictions.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activePredictions.map(p => (
                    <ActiveRiskCard key={p.id} prediction={p} timeRemaining={getTimeRemaining(p.predicted_failure_time)} />
                  ))}
                </div>
              ) : (
                <div className="py-20 glass-panel border-dashed text-center rounded-[2rem] opacity-60">
                  <CheckCircle2 className="w-10 h-10 text-success mx-auto mb-4" />
                  <p className="text-secondary-900 font-bold">Intégrité Totale</p>
                  <p className="text-secondary-500 text-sm">Aucun point de vigilance détecté sur le parc.</p>
                </div>
              )}

              {/* Historical Feed */}
              <div className="space-y-4 pt-4">
                <h2 className="text-xl font-display font-bold text-secondary-900 flex items-center gap-2">
                  <History className="w-5 h-5 text-secondary-400" />
                  Historique Complet
                </h2>
                <div className="bg-white rounded-[2rem] border border-secondary-200 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-secondary-50/50 border-b border-secondary-100">
                          <th className="px-6 py-4 text-[10px] font-bold text-secondary-400 uppercase tracking-widest">Équipement</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-secondary-400 uppercase tracking-widest">Risque</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-secondary-400 uppercase tracking-widest">Probabilité</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-secondary-400 uppercase tracking-widest">Échéance</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-secondary-400 uppercase tracking-widest">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-secondary-100">
                        {filteredPredictions.map(p => (
                          <tr key={p.id} className={`group hover:bg-secondary-50/50 transition-colors ${p.is_simulated ? 'bg-danger/5' : ''}`}>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                {p.is_simulated && <Beaker className="w-3.5 h-3.5 text-danger animate-pulse" />}
                                <div>
                                  <div className="font-bold text-secondary-900">{p.equipment?.name}</div>
                                  <div className="text-[10px] text-secondary-400 font-medium">{p.equipment?.type}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <RiskBadge level={p.alert_level} />
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-12 h-1 bg-secondary-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-1000 ${p.failure_probability > 0.7 ? 'bg-danger' : 'bg-primary-500'}`}
                                    style={{ width: `${p.failure_probability * 100}%` }}
                                  />
                                </div>
                                <span className={`text-sm font-bold ${p.failure_probability > 0.7 ? 'text-danger' : 'text-secondary-700'}`}>
                                  {(p.failure_probability * 100).toFixed(0)}%
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm font-medium text-secondary-600">
                                {new Date(p.predicted_failure_time).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <Link
                                href={`/equipment/${p.equipment_id}`}
                                className="p-2 text-secondary-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all inline-block"
                              >
                                <ChevronRight className="w-5 h-5" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar info */}
            <div className="space-y-6">
              <div className="bg-secondary-900 rounded-[2rem] p-8 text-white relative overflow-hidden group border border-white/5">
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center border border-primary-500/30">
                      <Activity className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg">Performance IA</h3>
                      <p className="text-secondary-400 text-[10px] font-bold uppercase tracking-widest">Modèle Déploié</p>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between text-sm font-bold mb-2">
                        <span>F1 Score</span>
                        <span className="text-primary-400">0.96</span>
                      </div>
                      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-500 rounded-full shadow-[0_0_12px_rgba(99,125,243,0.5)]" style={{ width: '96%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-bold mb-2">
                        <span>Recall</span>
                        <span className="text-primary-400">0.92</span>
                      </div>
                      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-500 rounded-full shadow-[0_0_12px_rgba(99,125,243,0.5)]" style={{ width: '92%' }} />
                      </div>
                    </div>
                  </div>
                  <p className="mt-10 text-[11px] text-secondary-400 leading-relaxed italic border-t border-white/5 pt-6">
                    Analyse des séries temporelles multi-variées pour l'anticipation des dérives physiques avant criticité.
                  </p>
                </div>
              </div>

              <div className="card-premium p-8">
                <h3 className="font-display font-bold text-secondary-900 mb-6 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary-500" />
                  Aide au Diagnostic
                </h3>
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-secondary-50 border border-secondary-100">
                    <p className="text-xs text-secondary-600 leading-relaxed font-semibold">
                      Les risques élevés nécessitent une inspection sur site sous 48h.
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-secondary-50 border border-secondary-100">
                    <p className="text-xs text-secondary-600 leading-relaxed font-semibold">
                      Le délai prévu est une estimation probabiliste basée sur la dégradation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}

function ActiveRiskCard({ prediction, timeRemaining }: any) {
  return (
    <div className={`card-premium group relative overflow-hidden transition-all duration-500 ${prediction.is_simulated ? 'border-danger/30 shadow-lg shadow-danger/10 ring-1 ring-danger/20' : 'border-secondary-200/50'
      }`}>
      {prediction.alert_level === 'high' && (
        <div className="absolute top-0 right-0 p-4">
          <div className="w-2 h-2 rounded-full bg-danger animate-ping" />
        </div>
      )}

      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${prediction.alert_level === 'high' ? 'bg-danger/5 text-danger border-danger/10' : 'bg-primary-50 text-primary-600 border-primary-100'
          }`}>
          {prediction.is_simulated ? <Beaker className="w-5 h-5 animate-bounce" /> : <AlertTriangle className="w-5 h-5" />}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-secondary-900 leading-none">{prediction.equipment?.name}</h3>
            {prediction.is_simulated && (
              <span className="px-1.5 py-0.5 bg-danger/10 text-danger text-[7px] font-black uppercase tracking-tighter rounded border border-danger/20">Simulé</span>
            )}
          </div>
          <p className="text-[10px] text-secondary-400 font-bold uppercase tracking-wider mt-1">{timeRemaining}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6 pt-2">
        <div>
          <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest leading-none">Confiance</span>
          <p className="text-lg font-display font-bold text-secondary-900 mt-1">{(prediction.confidence * 100).toFixed(0)}%</p>
        </div>
        <div>
          <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest leading-none">Probabilité</span>
          <p className="text-lg font-display font-bold text-danger mt-1">{(prediction.failure_probability * 100).toFixed(0)}%</p>
        </div>
      </div>

      <div className="w-full h-1 bg-secondary-100 rounded-full overflow-hidden mb-6">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${prediction.alert_level === 'high' ? 'bg-danger shadow-[0_0_8px_rgba(239,68,68,0.4)]' : 'bg-primary-500'}`}
          style={{ width: `${prediction.failure_probability * 100}%` }}
        />
      </div>

      <Link
        href={`/equipment/${prediction.equipment_id}`}
        className={`w-full py-2.5 text-white text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95 ${prediction.is_simulated ? 'bg-danger hover:bg-danger-600' : 'bg-secondary-900 hover:bg-primary-600'
          }`}
      >
        Voir le diagnostic
        <ChevronRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  )
}

function PredictionStat({ label, value, icon: Icon, color, active }: any) {
  const colors: any = {
    primary: 'text-primary-600 bg-primary-50',
    danger: 'text-danger bg-danger/5',
    success: 'text-success bg-success/5',
    warning: 'text-orange-600 bg-orange-50',
  }

  return (
    <div className={`bg-white p-5 rounded-[1.5rem] border ${active ? 'border-danger/20 shadow-lg shadow-danger/5 ring-1 ring-danger/10' : 'border-secondary-100'} shadow-sm`}>
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <div className="text-2xl font-display font-bold text-secondary-900 leading-none mb-1">{value}</div>
          <div className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest leading-none">{label}</div>
        </div>
      </div>
    </div>
  )
}

function RiskBadge({ level }: { level: string }) {
  const configs: any = {
    high: { text: 'Élevé', class: 'bg-danger/10 text-danger border-danger/10' },
    medium: { text: 'Modéré', class: 'bg-orange-100 text-orange-700 border-orange-200' },
    low: { text: 'Faible', class: 'bg-success/10 text-success border-success/10' },
  }
  const config = configs[level] || configs.low
  return (
    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${config.class}`}>
      {config.text}
    </span>
  )
}