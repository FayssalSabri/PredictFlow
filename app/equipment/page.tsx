import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Equipment } from '@/lib/types'
import ProtectedRoute from '../components/ProtectedRoute'
import {
  Plus,
  Search,
  MapPin,
  Calendar,
  ArrowUpRight,
  BarChart3,
  Settings,
  ShieldCheck,
  AlertTriangle,
  Zap,
  Activity,
  Layers
} from 'lucide-react'

async function getEquipment() {
  const { data, error } = await supabase
    .from('equipment')
    .select('*')
    .order('name')

  if (error) {
    console.error('Error fetching equipment:', error)
    return []
  }

  return data || []
}

export default async function EquipmentPage() {
  const equipment = await getEquipment()

  const statusCounts = equipment?.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1
    return acc
  }, {} as Record<string, number>) || {}

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-secondary-50/50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <nav className="flex mb-2" aria-label="Breadcrumb">
                <ol className="flex items-center space-x-2 text-[10px] font-bold text-secondary-400 uppercase tracking-widest">
                  <li>Actifs</li>
                  <li><span className="mx-2 opacity-50">/</span></li>
                  <li className="text-primary-600">Parc Industriel</li>
                </ol>
              </nav>
              <h1 className="text-3xl font-display font-bold text-secondary-900 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100/50">
                  <Layers className="w-5 h-5" />
                </div>
                Inventaire Actifs
              </h1>
              <p className="text-secondary-500 mt-1 text-sm font-medium">Gestion centralisée et suivi de santé du parc machines.</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400 group-focus-within:text-primary-500 transition-colors" />
                <input
                  type="text"
                  placeholder="Rechercher un actif..."
                  className="pl-10 pr-4 py-2.5 bg-white border border-secondary-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 w-64 transition-all shadow-sm"
                />
              </div>
              <button className="btn-primary py-2.5">
                <Plus className="w-4 h-4" />
                <span>Nouvel Actif</span>
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <QuickStat label="Actifs Totaux" value={equipment?.length || 0} icon={Layers} color="primary" />
            <QuickStat label="Opérationnels" value={statusCounts.operational || 0} icon={ShieldCheck} color="success" />
            <QuickStat label="Maintenance" value={statusCounts.maintenance || 0} icon={Settings} color="warning" />
            <QuickStat label="Points Critiques" value={statusCounts.critical || 0} icon={AlertTriangle} color="danger" active={statusCounts.critical > 0} />
          </div>

          {/* Equipment Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {!equipment || equipment.length === 0 ? (
              <div className="col-span-full py-24 text-center glass-panel rounded-[2rem] border-dashed">
                <div className="w-16 h-16 bg-secondary-100 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-secondary-200/50">
                  <Layers className="w-8 h-8 text-secondary-400" />
                </div>
                <h3 className="text-lg font-bold text-secondary-900">Aucun actif répertorié</h3>
                <p className="text-secondary-500 mt-1 text-sm">Initialisez votre parc pour activer la surveillance prédictive.</p>
                <button className="btn-primary mt-6 mx-auto">Ajouter un Équipement</button>
              </div>
            ) : (
              equipment.map((item) => (
                <EquipmentCard key={item.id} equipment={item} />
              ))
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}

function EquipmentCard({ equipment }: { equipment: Equipment }) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'operational': return { text: 'Opérationnel', classes: 'bg-success/10 text-success border-success/10' }
      case 'maintenance': return { text: 'En Maintenance', classes: 'bg-warning/10 text-warning border-warning/10' }
      case 'critical': return { text: 'Critique', classes: 'bg-danger/10 text-danger border-danger/10 animate-pulse' }
      default: return { text: 'Inconnu', classes: 'bg-secondary-100 text-secondary-600 border-secondary-200' }
    }
  }

  const config = getStatusConfig(equipment.status)

  // Mapping equipment types to Lucide Icons
  const getTypeIcon = (type: string) => {
    if (type.includes('Compresseur')) return <Activity className="w-5 h-5" />
    if (type.includes('Moteur')) return <Zap className="w-5 h-5" />
    if (type.includes('Pompe')) return <Activity className="w-5 h-5" />
    if (type.includes('Générateur')) return <Zap className="w-5 h-5" />
    return <Settings className="w-5 h-5" />
  }

  return (
    <div className="card-premium flex flex-col h-full group p-6">
      <div className="flex items-start justify-between mb-8">
        <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100/50 group-hover:scale-110 transition-transform duration-500">
          {getTypeIcon(equipment.type)}
        </div>
        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${config.classes}`}>
          {config.text}
        </span>
      </div>

      <div className="flex-1">
        <h3 className="text-lg font-display font-bold text-secondary-900 group-hover:text-primary-600 transition-colors leading-tight">
          {equipment.name}
        </h3>
        <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest mt-1.5 mb-8">{equipment.type}</p>

        <div className="space-y-4">
          <div className="flex items-center gap-3 text-xs font-semibold text-secondary-500">
            <div className="w-6 h-6 rounded-md bg-secondary-50 flex items-center justify-center">
              <MapPin className="w-3.5 h-3.5 text-secondary-400" />
            </div>
            {equipment.location}
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold text-secondary-500">
            <div className="w-6 h-6 rounded-md bg-secondary-50 flex items-center justify-center">
              <Calendar className="w-3.5 h-3.5 text-secondary-400" />
            </div>
            Mise en service: {new Date(equipment.installation_date).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
          </div>
        </div>
      </div>

      <div className="mt-10 pt-6 border-t border-secondary-100 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest leading-none">Indice de Santé</span>
          <div className="flex items-center gap-3 mt-2.5">
            <div className="w-20 h-1.5 bg-secondary-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-1000 ${equipment.status === 'operational' ? 'bg-success' :
                equipment.status === 'maintenance' ? 'bg-warning' : 'bg-danger'
                }`} style={{ width: equipment.status === 'operational' ? '100%' : equipment.status === 'maintenance' ? '60%' : '30%' }}></div>
            </div>
          </div>
        </div>
        <Link
          href={`/equipment/${equipment.id}`}
          className="w-10 h-10 bg-secondary-900 text-white rounded-xl hover:bg-primary-600 transition-all flex items-center justify-center group/btn active:scale-95 shadow-lg shadow-black/5"
        >
          <ArrowUpRight className="w-5 h-5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  )
}

function QuickStat({ label, value, icon: Icon, color, active }: any) {
  const colors: any = {
    primary: 'text-primary-600 bg-primary-100/30',
    success: 'text-success bg-success/5',
    warning: 'text-warning bg-warning/5',
    danger: 'text-danger bg-danger/5 shadow-[0_0_15px_rgba(239,68,68,0.1)]',
  }

  return (
    <div className={`bg-white p-5 rounded-2xl border ${active ? 'border-danger/20 ring-1 ring-danger/10' : 'border-secondary-100'} flex items-center gap-5 shadow-sm transition-all hover:shadow-md`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border border-transparent ${colors[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-2xl font-display font-bold text-secondary-900 leading-none mb-1">{value}</div>
        <div className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest leading-none opacity-80">{label}</div>
      </div>
    </div>
  )
}