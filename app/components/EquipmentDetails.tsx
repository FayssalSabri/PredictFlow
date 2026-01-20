'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Equipment, SensorData, Prediction, MaintenanceLog } from '@/lib/types'
import SensorChart from './SensorChart'
import PredictionList from './PredictionList'
import MaintenanceHistory from './MaintenanceHistory'
import {
  ArrowLeft,
  Activity,
  MapPin,
  Settings,
  ShieldCheck,
  AlertTriangle,
  BarChart3,
  Waves,
  Wrench,
  Zap,
  Calendar,
  ChevronRight,
  Box
} from 'lucide-react'

interface EquipmentDetailsProps {
  equipment: Equipment
  sensorData?: SensorData[]
  predictions?: Prediction[]
  maintenanceLogs?: MaintenanceLog[]
}

export default function EquipmentDetails({
  equipment,
  sensorData = [],
  predictions = [],
  maintenanceLogs = []
}: EquipmentDetailsProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'sensors' | 'predictions' | 'maintenance'>('overview')

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'operational': return { color: 'text-success bg-success/10 border-success/10', text: 'Opérationnel', icon: <ShieldCheck className="w-3.5 h-3.5" /> }
      case 'maintenance': return { color: 'text-warning bg-warning/10 border-warning/10', text: 'Maintenance', icon: <Settings className="w-3.5 h-3.5" /> }
      case 'critical': return { color: 'text-danger bg-danger/10 border-danger/10 animate-pulse', text: 'Critique', icon: <AlertTriangle className="w-3.5 h-3.5" /> }
      default: return { color: 'text-secondary-400 bg-secondary-100 border-secondary-200', text: 'Inconnu', icon: <Activity className="w-3.5 h-3.5" /> }
    }
  }

  const getEquipmentIcon = (type: string) => {
    if (type.includes('Compresseur')) return <Waves className="w-5 h-5" />
    if (type.includes('Moteur')) return <Settings className="w-5 h-5" />
    if (type.includes('Pompe')) return <Activity className="w-5 h-5" />
    if (type.includes('Générateur')) return <Zap className="w-5 h-5" />
    return <Box className="w-5 h-5" />
  }

  const status = getStatusConfig(equipment.status)

  return (
    <div className="min-h-screen bg-secondary-50/50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Page Header & Breadcrumbs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <nav className="flex mb-2" aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2 text-[10px] font-bold text-secondary-400 uppercase tracking-widest">
                <li><Link href="/equipment" className="hover:text-primary-600 transition-colors">Actifs</Link></li>
                <li><span className="mx-2 opacity-30">/</span></li>
                <li className="text-primary-600">{equipment.name}</li>
              </ol>
            </nav>
            <div className="flex items-center gap-4">
              <Link
                href="/equipment"
                className="p-2 rounded-xl bg-white border border-secondary-200 text-secondary-400 hover:text-primary-600 hover:border-primary-200 transition-all group shadow-sm"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              </Link>
              <div>
                <h1 className="text-3xl font-display font-bold text-secondary-900 leading-tight">{equipment.name}</h1>
                <p className="text-secondary-500 text-sm font-medium">{equipment.type} • ID: {equipment.id.split('-')[0].toUpperCase()}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <div className={`px-4 py-2 rounded-xl border flex items-center gap-2 text-sm font-bold shadow-sm bg-white ${status.color}`}>
              {status.icon}
              {status.text}
            </div>
            <button className="btn-primary py-2.5 px-6 shadow-lg shadow-primary-600/10 active:scale-95">
              Exporter Analyse
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          {/* Sidebar - Quick Info */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card-premium p-6 group">
              <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100/50 mb-6 group-hover:scale-105 transition-transform duration-500">
                {getEquipmentIcon(equipment.type)}
              </div>

              <div className="space-y-4">
                <InfoRow label="Localisation" value={equipment.location} icon={<MapPin className="w-4 h-4" />} />
                <InfoRow label="Installation" value={new Date(equipment.installation_date).toLocaleDateString('fr-FR')} icon={<Calendar className="w-4 h-4" />} />
                <InfoRow label="Dernière Maintenance" value={equipment.last_maintenance ? new Date(equipment.last_maintenance).toLocaleDateString('fr-FR') : 'Aucune'} icon={<Wrench className="w-4 h-4" />} />
              </div>

              <div className="mt-8 pt-6 border-t border-secondary-100">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-secondary-400 mb-3 px-1">
                  <span>Intégrité Globale</span>
                  <span className="text-success">98.2%</span>
                </div>
                <div className="h-2 w-full bg-secondary-100 rounded-full overflow-hidden shadow-inner">
                  <div className="h-full bg-success w-[98.2%] rounded-full transition-all duration-1000"></div>
                </div>
              </div>
            </div>

            <div className="bg-primary-900 rounded-[2rem] p-6 text-white overflow-hidden relative group">
              <div className="absolute right-0 bottom-0 opacity-10 -rotate-12 translate-x-4 translate-y-4 group-hover:scale-110 transition-transform duration-700">
                <ShieldCheck className="w-32 h-32" />
              </div>
              <h3 className="text-sm font-display font-bold mb-2">Support Prioritaire</h3>
              <p className="text-primary-200 text-xs mb-4 leading-relaxed opacity-80">Besoin d'une intervention experte sur cet actif ?</p>
              <button className="w-full py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-xl text-[10px] font-bold uppercase tracking-widest border border-white/10 transition-all active:scale-95">
                Contacter Expert
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">

            {/* Navigation Tabs */}
            <div className="bg-white p-1.5 rounded-2xl border border-secondary-200 shadow-sm flex gap-1.5 overflow-x-auto scrollbar-hide">
              {[
                { id: 'overview', name: 'Synthèse', icon: <BarChart3 className="w-4 h-4" /> },
                { id: 'sensors', name: 'Télémétrie', icon: <Activity className="w-4 h-4" /> },
                { id: 'predictions', name: 'Prédictions IA', icon: <Zap className="w-4 h-4" /> },
                { id: 'maintenance', name: 'Maintenance', icon: <Wrench className="w-4 h-4" /> }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 min-w-[120px] flex items-center justify-center gap-2.5 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === tab.id
                      ? 'bg-secondary-900 text-white shadow-xl shadow-secondary-900/10'
                      : 'text-secondary-500 hover:text-secondary-900 hover:bg-secondary-50'
                    }`}
                >
                  {tab.icon}
                  {tab.name}
                </button>
              ))}
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-3 duration-500">
              {activeTab === 'overview' && (
                <OverviewTab
                  equipment={equipment}
                  sensorData={sensorData}
                  predictions={predictions}
                  maintenanceLogs={maintenanceLogs}
                />
              )}

              {activeTab === 'sensors' && (
                <SensorChart sensorData={sensorData} />
              )}

              {activeTab === 'predictions' && (
                <PredictionList predictions={predictions} equipmentName={equipment.name} />
              )}

              {activeTab === 'maintenance' && (
                <MaintenanceHistory maintenanceLogs={maintenanceLogs} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between group/row">
      <span className="text-xs text-secondary-500 flex items-center gap-2 font-semibold">
        <span className="text-secondary-300 group-hover/row:text-primary-500 transition-colors">{icon}</span>
        {label}
      </span>
      <span className="text-xs font-bold text-secondary-900">{value}</span>
    </div>
  )
}

function OverviewTab({
  equipment,
  sensorData = [],
  predictions = [],
  maintenanceLogs = []
}: any) {
  const safeSensorData = Array.isArray(sensorData) ? sensorData : []
  const safePredictions = Array.isArray(predictions) ? predictions : []
  const safeMaintenanceLogs = Array.isArray(maintenanceLogs) ? maintenanceLogs : []

  const avgTemperature = safeSensorData.length > 0
    ? safeSensorData.reduce((sum, data) => sum + (data.temperature || 0), 0) / safeSensorData.length
    : 0

  const maxVibration = safeSensorData.length > 0
    ? Math.max(...safeSensorData.map(data => data.vibration || 0))
    : 0

  const activePredictionsCount = safePredictions.filter(p => p && p.is_active).length

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickStat label="Points de Données" value={safeSensorData.length} sub="Cycle 24h" icon={<Activity className="w-5 h-5" />} color="primary" />
        <QuickStat label="Temp. Moyenne" value={`${avgTemperature.toFixed(1)}°C`} sub="Nominal" icon={<Waves className="w-5 h-5" />} color="danger" />
        <QuickStat label="Vibration Max" value={`${maxVibration.toFixed(1)}`} sub="mm/s" icon={<Activity className="w-5 h-5" />} color="warning" />
        <QuickStat label="Alertes Actives" value={activePredictionsCount} sub="Analyse IA" icon={<Zap className="w-5 h-5" />} color="violet" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-premium p-6">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-secondary-100">
            <h3 className="text-sm font-bold font-display uppercase tracking-widest text-secondary-400">Dernières Activités</h3>
            <Link href="#" className="text-[10px] font-bold text-primary-600 hover:text-primary-800 uppercase tracking-widest">Voir Détails</Link>
          </div>

          <div className="space-y-4">
            {safeMaintenanceLogs.slice(0, 2).map((log, i) => (
              <ActivityItem key={i} title="Maintenance effectuée" time={new Date(log.performed_at).toLocaleDateString('fr-FR')} type="maintenance" />
            ))}
            {safeSensorData.length > 0 && (
              <ActivityItem title="Sync. Données Sensor" time={new Date(safeSensorData[0].timestamp).toLocaleTimeString('fr-FR')} type="data" />
            )}
            {activePredictionsCount > 0 && (
              <ActivityItem title="Détection Risque IA" time="Aujourd'hui" type="risk" />
            )}
          </div>
        </div>

        <div className="card-premium p-6 bg-secondary-900 border-none relative overflow-hidden flex flex-col justify-between group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-700">
            <ShieldCheck className="w-48 h-48 text-white" />
          </div>
          <div className="relative z-10">
            <h3 className="text-xs font-bold uppercase tracking-widest text-secondary-500 mb-6">Santé Système</h3>
            <div className="text-5xl font-display font-bold text-white mb-2 tracking-tighter">94<span className="text-2xl text-secondary-600 ml-1">.2%</span></div>
            <p className="text-xs font-medium text-secondary-400 leading-relaxed">L'analyse neuronale indique une stabilité optimale des composants principaux.</p>
          </div>

          <div className="relative z-10 mt-10">
            <button className="w-full py-3 bg-white/10 hover:bg-white hover:text-secondary-900 transition-all rounded-xl text-[10px] font-bold uppercase tracking-widest text-white border border-white/10 active:scale-95 shadow-lg">
              Lancer Diagnostic Manuel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function QuickStat({ label, value, sub, icon, color }: any) {
  const colors: any = {
    primary: 'text-primary-600 bg-primary-100/40',
    success: 'text-success bg-success/10',
    danger: 'text-danger bg-danger/10',
    warning: 'text-warning bg-warning/10',
    violet: 'text-primary-400 bg-primary-50',
  }

  return (
    <div className="card-premium p-5 transition-all hover:translate-y-[-2px] group">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border border-transparent mb-6 ${colors[color] || colors.primary}`}>
        {icon}
      </div>
      <div>
        <dt className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest mb-1.5 opacity-80">{label}</dt>
        <dd className="text-2xl font-display font-bold text-secondary-900 leading-none">{value}</dd>
        {sub && <p className="text-[9px] font-bold text-secondary-500 uppercase tracking-widest mt-2">{sub}</p>}
      </div>
    </div>
  )
}

function ActivityItem({ title, time, type }: any) {
  const icons: any = {
    maintenance: <Wrench className="w-4 h-4" />,
    data: <Activity className="w-4 h-4" />,
    risk: <AlertTriangle className="w-4 h-4 text-danger" />
  }
  return (
    <div className="flex items-center justify-between p-3.5 rounded-xl bg-secondary-50/50 border border-secondary-100 hover:bg-white hover:border-primary-100 hover:shadow-sm transition-all group cursor-default">
      <div className="flex items-center gap-4">
        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center border border-secondary-100 text-secondary-400 group-hover:text-primary-600 transition-colors">
          {icons[type]}
        </div>
        <span className="text-xs font-bold text-secondary-700">{title}</span>
      </div>
      <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest">{time}</span>
    </div>
  )
}