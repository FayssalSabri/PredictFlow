'use client'
import { MaintenanceLog } from '@/lib/types'
import {
  Wrench,
  ShieldCheck,
  History,
  Clock,
  User,
  Euro,
  Calendar,
  Plus,
  ArrowRight,
  Shield,
  CircleCheck,
  AlertTriangle,
  ChevronDown
} from 'lucide-react'

interface MaintenanceHistoryProps {
  maintenanceLogs: MaintenanceLog[]
}

export default function MaintenanceHistory({ maintenanceLogs }: MaintenanceHistoryProps) {

  const getMaintenanceTypeConfig = (type: string) => {
    const t = type.toLowerCase()
    if (t.includes('préventive') || t.includes('preventive')) {
      return { color: 'text-success bg-success/10 border-success/20', icon: <Shield className="w-4 h-4" />, label: 'Préventive' }
    }
    if (t.includes('corrective')) {
      return { color: 'text-warning bg-warning/10 border-warning/20', icon: <Wrench className="w-4 h-4" />, label: 'Corrective' }
    }
    if (t.includes('prédictive') || t.includes('predictive')) {
      return { color: 'text-primary-600 bg-primary-50 border-primary-100', icon: <CircleCheck className="w-4 h-4" />, label: 'Prédictive' }
    }
    return { color: 'text-secondary-500 bg-secondary-50 border-secondary-200', icon: <Wrench className="w-4 h-4" />, label: 'Standard' }
  }

  const preventiveCount = maintenanceLogs.filter(log =>
    log.maintenance_type.toLowerCase().includes('préventive') ||
    log.maintenance_type.toLowerCase().includes('preventive')
  ).length

  const correctiveCount = maintenanceLogs.filter(log =>
    log.maintenance_type.toLowerCase().includes('corrective')
  ).length

  const totalDuration = maintenanceLogs.reduce((total, log) => total + (log.duration_minutes || 0), 0)

  if (maintenanceLogs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-4 bg-white rounded-3xl border border-dashed border-secondary-200 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-secondary-50 flex items-center justify-center text-secondary-400 border border-secondary-100">
          <History className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-secondary-900 font-display">Aucun Historique</h3>
          <p className="text-secondary-500 text-sm font-medium">L'actif n'a enregistré aucune intervention de maintenance à ce jour.</p>
          <button className="mt-8 btn-primary px-8 active:scale-95 shadow-lg shadow-primary-600/10">
            Nouvelle Intervention
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">

      {/* QUICK KPI SUMMARY */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatItem label="Volume Total" value={maintenanceLogs.length} sub="Interventions" icon={<History className="w-5 h-5 text-secondary-400" />} />
        <StatItem label="Qualité Préventive" value={`${((preventiveCount / maintenanceLogs.length) * 100).toFixed(0)}%`} sub="Optimisé" icon={<ShieldCheck className="w-5 h-5 text-success" />} />
        <StatItem label="Réparations" value={correctiveCount} sub="Correctives" icon={<AlertTriangle className="w-5 h-5 text-warning" />} />
        <StatItem label="Temps d'arrêt" value={`${totalDuration}m`} sub="Indisponibilité" icon={<Clock className="w-5 h-5 text-primary-500" />} />
      </div>

      {/* FILTER & HEADER */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-bold font-display uppercase tracking-widest text-secondary-500 flex items-center gap-2.5">
            <Calendar className="w-4.5 h-4.5" />
            Journal Chronologique des Interventions
          </h3>
          <div className="flex items-center gap-4">
            <button className="text-[10px] font-bold text-secondary-500 uppercase tracking-widest flex items-center gap-1.5 transition-colors hover:text-secondary-900">
              Filtre <ChevronDown className="w-4 h-4" />
            </button>
            <button className="text-[10px] font-bold text-primary-600 hover:text-primary-800 uppercase tracking-widest flex items-center gap-1.5 transition-colors">
              <Plus className="w-3.5 h-3.5" /> Planifier
            </button>
          </div>
        </div>

        {/* LOG LIST */}
        <div className="space-y-4">
          {maintenanceLogs.map((log, index) => {
            const config = getMaintenanceTypeConfig(log.maintenance_type)
            return (
              <div key={log.id} className="card-premium p-6 group transition-all bg-white border border-secondary-100 shadow-xl shadow-secondary-900/5 hover:border-primary-100 hover:translate-y-[-2px]">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8">
                  <div className="flex items-start gap-6">
                    <div className={`p-4 rounded-2xl border ${config.color} shrink-0 shadow-sm transition-transform group-hover:scale-105`}>
                      {config.icon}
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-4">
                        <h4 className="text-lg font-bold font-display text-secondary-900 leading-none">{log.maintenance_type}</h4>
                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest border ${config.color} shadow-sm`}>
                          {config.label}
                        </span>
                      </div>
                      <p className="text-secondary-500 text-sm font-medium max-w-2xl leading-relaxed">{log.description || "Rapport technique non renseigné pour cette intervention."}</p>

                      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-4">
                        <LogMeta label="Opérateur" value={log.technician || "Équipe Interne"} icon={<User className="w-3.5 h-3.5" />} />
                        <LogMeta label="Durée" value={`${log.duration_minutes || '--'} min`} icon={<Clock className="w-3.5 h-3.5" />} />
                        <LogMeta label="Coût" value={`${log.cost || '0'} €`} icon={<Euro className="w-3.5 h-3.5" />} />
                        <LogMeta label="Validé le" value={new Date(log.performed_at).toLocaleDateString('fr-FR')} icon={<Calendar className="w-3.5 h-3.5" />} />
                      </div>
                    </div>
                  </div>

                  <div className="flex xl:flex-col items-center xl:items-end justify-between xl:justify-center gap-3 xl:min-w-[180px]">
                    <div className="flex flex-col xl:items-end">
                      <div className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest leading-none mb-1.5 opacity-60">Référence</div>
                      <div className="text-xs font-mono font-bold text-secondary-700 bg-secondary-50 px-2 py-1 rounded">#LOG-{maintenanceLogs.length - index}</div>
                    </div>

                    {log.next_scheduled_maintenance && (
                      <div className="xl:mt-4 p-3 bg-primary-50/50 border border-primary-100 rounded-xl flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center border border-primary-100/50 text-primary-600 shadow-sm">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-[8px] font-bold text-primary-400 uppercase tracking-widest leading-none mb-1">Échéance future</div>
                          <div className="text-[11px] font-bold text-secondary-900 leading-none">
                            {new Date(log.next_scheduled_maintenance).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* FOOTER CTA */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-[2.5rem] p-8 lg:p-12 text-white shadow-2xl shadow-primary-500/20 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden group">
        <div className="absolute right-0 bottom-0 opacity-10 -rotate-12 translate-x-8 translate-y-8 group-hover:scale-110 transition-transform duration-700">
          <Wrench className="w-48 h-48" />
        </div>
        <div className="max-w-md text-center md:text-left relative z-10">
          <h4 className="text-2xl font-bold font-display mb-3">Planification Prédictive</h4>
          <p className="text-primary-100 text-sm font-medium opacity-90 leading-relaxed">Augmentez la disponibilité de vos actifs en activant le mode de maintenance assisté par l'IA.</p>
        </div>
        <button className="bg-white hover:bg-primary-50 text-primary-700 font-bold text-xs uppercase tracking-widest px-10 py-4 rounded-2xl transition-all shadow-xl active:scale-95 flex items-center gap-3 group relative z-10">
          Ouvrir Planning <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  )
}

function StatItem({ label, value, sub, icon }: any) {
  return (
    <div className="card-premium p-6 bg-white border border-secondary-100 shadow-sm transition-all hover:shadow-md">
      <div className="w-10 h-10 rounded-xl bg-secondary-50 flex items-center justify-center border border-secondary-100 text-secondary-400 mb-6">
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest mb-1 leading-none opacity-80">{label}</p>
        <div className="text-2xl font-display font-bold text-secondary-900 leading-none">{value}</div>
        {sub && <p className="text-[9px] font-bold text-secondary-500 uppercase tracking-widest mt-2">{sub}</p>}
      </div>
    </div>
  )
}

function LogMeta({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-secondary-300 shrink-0">{icon}</span>
      <span className="text-[10px] text-secondary-400 font-bold uppercase tracking-tight">{label}:</span>
      <span className="text-xs font-bold text-secondary-700">{value}</span>
    </div>
  )
}