import HealthAnalytics from '../components/HealthAnalytics'
import EquipmentStatus from '../components/EquipmentStatus'
import AlertPanel from '../components/AlertPanel'
import SensorDataPanel from '../components/SensorDataPanel'
import { supabase } from '@/lib/supabase'
import ProtectedRoute from '../components/ProtectedRoute'
import ReportGenerator from '../components/ReportGenerator'
import { BarChart3, Shield, Beaker, Activity, CheckCircle2, AlertTriangle, Zap, Calendar, Clock, RefreshCw } from 'lucide-react'
import { SimulationProvider } from '../contexts/SimulationContext'
import SimulationControl from '../components/SimulationControl'

async function getDashboardStats() {
  const { count: totalEquipment } = await supabase
    .from('equipment')
    .select('*', { count: 'exact', head: true })

  const { count: operationalEquipment } = await supabase
    .from('equipment')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'operational')

  const { count: activeAlerts } = await supabase
    .from('predictions')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('alert_level', 'high')

  const { count: todayPredictions } = await supabase
    .from('predictions')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .gte('predicted_failure_time', new Date().toISOString().split('T')[0])

  return {
    totalEquipment: totalEquipment || 0,
    operationalEquipment: operationalEquipment || 0,
    activeAlerts: activeAlerts || 0,
    todayPredictions: todayPredictions || 0
  }
}

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  return (
    <ProtectedRoute>
      <SimulationProvider>
        <div className="min-h-screen bg-secondary-50/50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-1">
                <nav className="flex mb-2" aria-label="Breadcrumb">
                  <ol className="flex items-center space-x-2 text-[10px] font-bold text-secondary-400 uppercase tracking-widest">
                    <li>Dashboard</li>
                    <li><span className="mx-2 opacity-50">/</span></li>
                    <li className="text-primary-600">Vue Globale</li>
                  </ol>
                </nav>
                <h1 className="text-3xl font-display font-bold text-secondary-900 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100/50">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  Tableau de Bord
                </h1>
                <p className="text-secondary-500 text-sm font-medium">Surveillance analytique et intégrité opérationnelle du parc.</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
                <SimulationControl />
                <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl border border-secondary-200 shadow-sm">
                  <div className="px-3 py-1.5 flex items-center gap-2 text-sm font-medium text-secondary-600">
                    <Calendar className="w-4 h-4 text-primary-500" />
                    {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                  </div>
                  <div className="px-3 py-1.5 bg-secondary-50 rounded-xl flex items-center gap-2 text-sm font-bold text-secondary-900">
                    <Clock className="w-4 h-4 text-primary-500" />
                    {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            </div>

            {/* KPI Grid ...rest of the content remains the same... */}

            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Actifs Totaux"
                value={stats.totalEquipment}
                icon={BarChart3}
                trend="+2 ce mois"
                color="primary"
              />
              <StatCard
                label="Santé Parc"
                value={stats.operationalEquipment}
                icon={Shield}
                trend="94% Opérationnel"
                color="success"
              />
              <StatCard
                label="Points Critiques"
                value={stats.activeAlerts}
                icon={AlertTriangle}
                trend="Action requise"
                color="danger"
              />
              <StatCard
                label="Analyses/24h"
                value={stats.todayPredictions}
                icon={Zap}
                trend="Flux temps réel"
                color="violet"
              />
            </div>

            <HealthAnalytics />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* Main Area: Status & Simulation (2/3) */}
              <div className="xl:col-span-2 space-y-8">
                <div className="card-premium h-fit">
                  <div className="flex items-center justify-between mb-8 pb-4 border-b border-secondary-100">
                    <h2 className="text-lg font-display font-bold text-secondary-900">Surveillance des Actifs</h2>
                    <button className="text-[10px] font-bold text-primary-600 hover:text-primary-700 uppercase tracking-widest border border-primary-100 px-3 py-1 rounded-full hover:bg-primary-50 transition-colors">Détails</button>
                  </div>
                  <EquipmentStatus />
                </div>
              </div>

              {/* Sidebar: Recent Alerts (1/3) */}
              <div className="space-y-8">
                <div className="card-premium h-fit">
                  <div className="flex items-center justify-between mb-8 pb-4 border-b border-secondary-100">
                    <h2 className="text-lg font-display font-bold text-secondary-900">Alertes Récentes</h2>
                    <span className="px-2 py-0.5 bg-danger/10 text-danger text-[10px] font-bold uppercase tracking-wider rounded border border-danger/20">Criticité Élevée</span>
                  </div>
                  <AlertPanel />
                </div>
              </div>
            </div>

            {/* Full Width: Sensor Data */}
            <div className="w-full">
              <SensorDataPanel />
            </div>

            {/* Full Width Dedicated Section: Expert Reports */}
            <div className="card-premium p-8 lg:p-10 border-t-4 border-t-primary-600">
              <div className="max-w-4xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-6 border-b border-secondary-100">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-display font-bold text-secondary-900">Pôle de Rapports Experts</h2>
                    <p className="text-secondary-500 text-sm font-medium">
                      Analyses analytiques approfondies et exports conformes aux standards.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-primary-50 rounded-xl text-primary-700 text-xs font-bold uppercase tracking-widest border border-primary-100">
                    <BarChart3 className="w-4 h-4" />
                    Scanner Analytique
                  </div>
                </div>

                <div className="max-w-4xl mx-auto">
                  <ReportGenerator />
                </div>
              </div>
            </div>
          </div>
        </div>
      </SimulationProvider>
    </ProtectedRoute>
  )
}

function StatCard({ label, value, icon: Icon, trend, color }: any) {
  const colors: any = {
    primary: 'text-primary-600 bg-primary-100/30',
    success: 'text-success bg-success/5',
    danger: 'text-danger bg-danger/5',
    violet: 'text-accent-violet bg-accent-violet/5',
  }

  return (
    <div className="card-premium p-6 flex flex-col justify-between group transition-all duration-300">
      <div className="flex items-start justify-between">
        <div className={`p-3 rounded-2xl ${colors[color] || colors.primary} transition-all group-hover:bg-opacity-80 group-hover:scale-110 border border-transparent group-hover:border-current/10`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest leading-none mt-1 opacity-60">{trend}</span>
      </div>
      <div className="mt-8">
        <dt className="text-xs font-bold text-secondary-400 uppercase tracking-widest mb-2">{label}</dt>
        <dd className="text-3xl font-display font-bold text-secondary-900 tracking-tight">{value}</dd>
      </div>
    </div>
  )
}