import Link from 'next/link'
import { supabase } from '@/lib/supabase'

async function getStats() {
  const { count: equipmentCount } = await supabase
    .from('equipment')
    .select('*', { count: 'exact', head: true })

  const { count: activeAlerts } = await supabase
    .from('predictions')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('alert_level', 'high')

  return {
    equipmentCount: equipmentCount || 0,
    activeAlerts: activeAlerts || 0
  }
}

export default async function Home() {
  const stats = await getStats()

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-transparent sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <div className="pt-10 mx-auto max-w-7xl px-4 sm:pt-12 sm:px-6 md:pt-16 lg:pt-20 lg:px-8 xl:pt-28">
              <div className="sm:text-center lg:text-left">
                <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                  <span className="block">Maintenance</span>
                  <span className="block text-blue-600">Prédictive 4.0</span>
                </h1>
                <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  PredictFlow utilise l'intelligence artificielle pour anticiper les défaillances 
                  de vos équipements industriels 24 heures à l'avance.
                </p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    <Link
                      href="/dashboard"
                      className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 md:py-4 md:text-lg md:px-10"
                    >
                      Accéder au Dashboard
                    </Link>
                  </div>
                  <div className="mt-3 sm:mt-0 sm:ml-3">
                    <Link
                      href="/equipment"
                      className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 md:py-4 md:text-lg md:px-10"
                    >
                      Voir les Équipements
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{stats.equipmentCount}</div>
              <div className="text-lg text-gray-600">Équipements surveillés</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">24h</div>
              <div className="text-lg text-gray-600">D'avance sur les pannes</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">LSTM</div>
              <div className="text-lg text-gray-600">Modèle IA avancé</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{stats.activeAlerts}</div>
              <div className="text-lg text-gray-600">Alertes actives</div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Fonctionnalités Principales
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Une solution complète pour la maintenance prédictive
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Dashboard Temps Réel</h3>
              <p className="text-gray-600">
                Surveillance en temps réel de tous vos équipements avec alertes instantanées.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🪄</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Prédictions LSTM</h3>
              <p className="text-gray-600">
                Modèle d'IA qui prédit les défaillances 24 heures à l'avance avec haute précision.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📈</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Analytics Avancés</h3>
              <p className="text-gray-600">
                Rapports détaillés et analyses des tendances pour optimiser la maintenance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}