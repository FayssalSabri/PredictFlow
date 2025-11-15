// app/dashboard/page.tsx
import EquipmentStatus from '../components/EquipmentStatus'
import AlertPanel from '../components/AlertPanel'
import SensorDataPanel from '../components/SensorDataPanel'
import { supabase } from '@/lib/supabase'
import TestLSTM from '../components/TestLSTM'
import ProtectedRoute from '../components/ProtectedRoute'
import ReportGenerator from '../components/ReportGenerator'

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

function DashboardContent() {
  // Ce composant sera rendu côté client après la vérification d'authentification
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* En-tête */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard PredictFlow</h1>
            <p className="text-gray-600 mt-1">
              Surveillance en temps réel de vos équipements industriels
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">
              {new Date().toLocaleDateString('fr-FR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
            <div className="text-xs text-gray-500">
              Dernière mise à jour: {new Date().toLocaleTimeString('fr-FR')}
            </div>
          </div>
        </div>
        
        <TestLSTM />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-2xl">🏭</span>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-600">Équipements Totaux</h3>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-2xl">✔️</span>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-600">Opérationnels</h3>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-2xl">🚨</span>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-600">Alertes Critiques</h3>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-2xl">🪄</span>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-600">Prédictions Aujourd'hui</h3>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contenu Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EquipmentStatus />
          <AlertPanel />
        </div>

        {/* Section Rapports Avancés */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <h2 className="text-xl font-semibold text-gray-900">Système de Rapports Avancés</h2>
            <p className="text-gray-600 text-sm mt-1">
              Générez des rapports détaillés et des analyses de performance
            </p>
          </div>
          <div className="p-6">
            <ReportGenerator />
          </div>
        </div>

        {/* Données des capteurs en temps réel */}
        <SensorDataPanel />
      </div>
    </div>
  )
}

export default async function DashboardPage() {
  // Récupérer les stats côté serveur
  const stats = await getDashboardStats()

  return (
    <ProtectedRoute>
      <DashboardContentWithStats stats={stats} />
    </ProtectedRoute>
  )
}

// Composant client pour utiliser les stats
function DashboardContentWithStats({ stats }: { stats: any }) {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* En-tête */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard PredictFlow</h1>
            <p className="text-gray-600 mt-1">
              Surveillance en temps réel de vos équipements industriels
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">
              {new Date().toLocaleDateString('fr-FR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
            <div className="text-xs text-gray-500">
              Dernière mise à jour: {new Date().toLocaleTimeString('fr-FR')}
            </div>
          </div>
        </div>
        
        <TestLSTM />

        {/* KPI Cards avec les vraies stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-2xl">🏭</span>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-600">Équipements Totaux</h3>
                <p className="text-3xl font-bold text-gray-900">{stats.totalEquipment}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-2xl">✔️</span>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-600">Opérationnels</h3>
                <p className="text-3xl font-bold text-gray-900">{stats.operationalEquipment}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-2xl">🚨</span>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-600">Alertes Critiques</h3>
                <p className="text-3xl font-bold text-gray-900">{stats.activeAlerts}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-2xl">🪄</span>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-600">Prédictions Aujourd'hui</h3>
                <p className="text-3xl font-bold text-gray-900">{stats.todayPredictions}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contenu Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EquipmentStatus />
          <AlertPanel />
        </div>

        {/* Section Rapports Avancés */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <h2 className="text-xl font-semibold text-gray-900">Centre de Reporting</h2>
            <p className="text-gray-600 text-sm mt-1">
              Générez des rapports détaillés et des analyses de performance
            </p>
          </div>
          <div className="p-6">
            <ReportGenerator />
          </div>
        </div>

        {/* Données des capteurs en temps réel */}
        <SensorDataPanel />
      </div>
    </div>
  )
}