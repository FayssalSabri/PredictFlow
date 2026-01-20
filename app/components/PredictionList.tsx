'use client'
import { Prediction } from '@/lib/types'
import {
  AlertCircle,
  Clock,
  ShieldCheck,
  Zap,
  Activity,
  ChevronRight,
  TrendingUp,
  History,
  Timer
} from 'lucide-react'

interface PredictionListProps {
  predictions: Prediction[]
  equipmentName: string
}

export default function PredictionList({ predictions, equipmentName }: PredictionListProps) {
  const activePredictions = predictions.filter(p => p.is_active)
  const historicalPredictions = predictions.filter(p => !p.is_active)

  const getAlertLevelConfig = (level: string) => {
    switch (level) {
      case 'high': return { color: 'text-danger bg-danger/10 border-danger/10', icon: <AlertCircle className="w-5 h-5" />, label: 'Critique' }
      case 'medium': return { color: 'text-warning bg-warning/10 border-warning/10', icon: <Zap className="w-5 h-5" />, label: 'Modéré' }
      case 'low': return { color: 'text-primary-600 bg-primary-50 border-primary-100/50', icon: <TrendingUp className="w-5 h-5" />, label: 'Analyse' }
      default: return { color: 'text-secondary-500 bg-secondary-50 border-secondary-200', icon: <Activity className="w-5 h-5" />, label: 'Monitoring' }
    }
  }

  const getTimeRemaining = (predictionTime: string) => {
    const now = new Date()
    const target = new Date(predictionTime)
    const diff = target.getTime() - now.getTime()

    if (diff <= 0) return 'Délai Dépassé'

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

    if (days > 0) return `${days}j ${hours}h`
    if (hours > 0) return `${hours}h`
    return '< 1h'
  }

  if (predictions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-4 bg-white rounded-3xl border border-dashed border-secondary-200 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-secondary-50 flex items-center justify-center text-secondary-400 border border-secondary-100">
          <Zap className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-secondary-900 font-display">Scan IA en cours</h3>
          <p className="text-secondary-500 text-sm font-medium">L'algorithme LSTM n'a pas encore identifié de dérive critique pour {equipmentName}.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">

      {/* ACTIVE ANALYSES SECTION */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-[11px] font-bold font-display uppercase tracking-widest text-secondary-500 flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 bg-danger rounded-full animate-ping shadow-[0_0_8px_#ef4444] opacity-75"></span>
            Analyses Prédictives - Alertes Actives
          </h3>
          <span className="bg-secondary-900 text-white text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
            {activePredictions.length} Focus
          </span>
        </div>

        {activePredictions.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {activePredictions.map(prediction => {
              const config = getAlertLevelConfig(prediction.alert_level)
              return (
                <div key={prediction.id} className="card-premium p-6 group relative overflow-hidden bg-white shadow-xl shadow-secondary-900/5 ring-1 ring-secondary-100 transition-all hover:translate-y-[-2px]">
                  {/* Watermark Probability */}
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity pointer-events-none">
                    <div className="text-8xl font-black font-display tracking-tight">{(prediction.failure_probability * 100).toFixed(0)}</div>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
                    <div className="flex items-start gap-6">
                      <div className={`p-4 rounded-2xl border ${config.color} shrink-0 shadow-sm`}>
                        {config.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-xl font-bold font-display text-secondary-900 leading-none">Alerte de Criticité : {config.label}</h4>
                          <span className="text-[9px] font-bold text-primary-600 uppercase tracking-widest bg-primary-50 px-2 py-0.5 rounded border border-primary-100 leading-none">Moteur Neuronale v4.2</span>
                        </div>
                        <p className="text-secondary-500 text-sm font-medium mb-6">La détection d'une dérive sensorielle suggère une maintenance préventive immédiate.</p>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                          <PredictStatItem label="Probabilité" value={`${(prediction.failure_probability * 100).toFixed(1)}%`} />
                          <PredictStatItem label="Confiance IA" value={`${(prediction.confidence * 100).toFixed(1)}%`} />
                          <PredictStatItem label="Échéance" value={new Date(prediction.predicted_failure_time).toLocaleDateString('fr-FR')} />
                          <PredictStatItem label="Deadline Countdown" value={getTimeRemaining(prediction.predicted_failure_time)} highlighted />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 min-w-[200px]">
                      <button className="w-full px-5 py-3 bg-white hover:bg-secondary-50 border border-secondary-200 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-sm">
                        Données Sources
                      </button>
                      <button className="w-full px-5 py-3 bg-secondary-900 hover:bg-secondary-800 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2">
                        Signaler Correction <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Visual Risk Indicator */}
                  <div className="mt-10">
                    <div className="flex justify-between items-center mb-3 px-1">
                      <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest">Graduation du Risque</span>
                      <span className={`text-xs font-bold font-mono ${prediction.failure_probability > 0.7 ? 'text-danger' : 'text-warning'}`}>
                        {Math.round(prediction.failure_probability * 100)}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-secondary-50 rounded-full overflow-hidden p-[1px] border border-secondary-100 shadow-inner">
                      <div
                        className={`h-full rounded-full transition-all duration-[2000ms] ease-out ${prediction.alert_level === 'high' ? 'bg-danger shadow-[0_0_12px_rgba(239,68,68,0.3)]' :
                            prediction.alert_level === 'medium' ? 'bg-warning' : 'bg-primary-500'
                          }`}
                        style={{ width: `${prediction.failure_probability * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="py-12 bg-success/5 border border-dashed border-success/20 rounded-[2.5rem] flex flex-col items-center justify-center gap-4 text-success/80">
            <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold font-display uppercase tracking-widest">Surveillance Nominale • Aucun Risque Identifié</p>
          </div>
        )}
      </section>

      {/* HISTORICAL LOGS */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-[11px] font-bold font-display uppercase tracking-widest text-secondary-500 flex items-center gap-2.5">
            <History className="w-4.5 h-4.5" />
            Journal Historique des Prédictions Résolues
          </h3>
        </div>

        {historicalPredictions.length > 0 ? (
          <div className="card-premium overflow-hidden border border-secondary-100 shadow-md">
            <table className="w-full text-left">
              <thead className="bg-secondary-50/50">
                <tr>
                  <Th>Généré le</Th>
                  <Th>Criticité</Th>
                  <Th>Risque Final</Th>
                  <Th>Confiance</Th>
                  <Th>Prévu pour</Th>
                  <Th>Statut</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {historicalPredictions.map(prediction => (
                  <tr key={prediction.id} className="hover:bg-primary-50/30 transition-colors group">
                    <td className="px-6 py-4 text-xs font-mono font-bold text-secondary-500">
                      {new Date(prediction.prediction_timestamp || new Date()).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-[9px] font-bold border transition-colors ${getAlertLevelConfig(prediction.alert_level).color}`}>
                        <div className="w-1 h-1 rounded-full bg-current shadow-[0_0_4px_currentColor]"></div>
                        {prediction.alert_level.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-secondary-900 leading-none">
                      {(prediction.failure_probability * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-secondary-500">
                      {(prediction.confidence * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-secondary-700">
                      {new Date(prediction.predicted_failure_time).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-2 text-[10px] font-bold text-success uppercase tracking-widest">
                        <ShieldCheck className="w-3.5 h-3.5" /> Corrigé
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 opacity-30 border-t border-secondary-100">
            <History className="w-10 h-10 mx-auto mb-4" />
            <p className="text-[10px] font-bold uppercase tracking-widest leading-loose">Aucune archive de prédiction disponible</p>
          </div>
        )}
      </section>
    </div>
  )
}

function PredictStatItem({ label, value, highlighted = false }: any) {
  return (
    <div>
      <div className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest mb-2 leading-none">{label}</div>
      <div className={`text-sm font-bold font-display leading-none ${highlighted ? 'text-danger' : 'text-secondary-900'}`}>
        {value}
      </div>
    </div>
  )
}

function Th({ children }: any) {
  return (
    <th className="px-6 py-4 text-[10px] font-bold text-secondary-500 uppercase tracking-widest text-left">
      {children}
    </th>
  )
}