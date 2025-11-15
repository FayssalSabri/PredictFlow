import { supabase } from '@/lib/supabase'
import { Prediction } from '@/lib/types'
import Link from 'next/link'

async function getPredictions() {
  const { data, error } = await supabase
    .from('predictions')
    .select('*, equipment(name, type, location)')
    .order('predicted_failure_time', { ascending: true })
    .limit(50)

  if (error) {
    console.error('Error fetching predictions:', error)
    return []
  }

  return data || []
}

export default async function PredictionsPage() {
  const predictions = await getPredictions()
  const activePredictions = predictions.filter(p => p.is_active)
  const historicalPredictions = predictions.filter(p => !p.is_active)

  const getAlertIcon = (level: string) => {
    switch (level) {
      case 'high': return '🔴'
      case 'medium': return '🟡'
      case 'low': return '🔵'
      default: return '⚪'
    }
  }

  const getAlertColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-50 border-red-200 text-red-800'
      case 'medium': return 'bg-yellow-50 border-yellow-200 text-yellow-800'
      case 'low': return 'bg-blue-50 border-blue-200 text-blue-800'
      default: return 'bg-gray-50 border-gray-200 text-gray-800'
    }
  }

  const getTimeRemaining = (predictionTime: string) => {
    const now = new Date()
    const target = new Date(predictionTime)
    const diff = target.getTime() - now.getTime()
    
    if (diff <= 0) return 'Dépassé'
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    
    if (days > 0) return `Dans ${days}j ${hours}h`
    if (hours > 0) return `Dans ${hours}h`
    return 'Moins d\'une heure'
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Prédictions LSTM</h1>
              <p className="text-gray-600 mt-1">
                Analyse prédictive des défaillances d'équipements
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">{activePredictions.length}</div>
              <div className="text-sm text-gray-600">Alertes actives</div>
            </div>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="text-2xl font-bold text-gray-900">{predictions.length}</div>
              <div className="text-sm text-gray-600">Prédictions totales</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-red-200">
              <div className="text-2xl font-bold text-red-600">
                {predictions.filter(p => p.alert_level === 'high').length}
              </div>
              <div className="text-sm text-red-600">Risques élevés</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-yellow-200">
              <div className="text-2xl font-bold text-yellow-600">
                {predictions.filter(p => p.alert_level === 'medium').length}
              </div>
              <div className="text-sm text-yellow-600">Risques modérés</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-green-200">
              <div className="text-2xl font-bold text-green-600">
                {predictions.filter(p => p.alert_level === 'low').length}
              </div>
              <div className="text-sm text-green-600">Risques faibles</div>
            </div>
          </div>
        </div>

        {/* Alertes actives */}
        {activePredictions.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <span className="w-3 h-3 bg-red-500 rounded-full mr-2 animate-pulse"></span>
              Alertes Actives ({activePredictions.length})
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activePredictions.map(prediction => (
                <div 
                  key={prediction.id}
                  className={`p-6 border rounded-lg ${getAlertColor(prediction.alert_level)} transition-all hover:shadow-md`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{getAlertIcon(prediction.alert_level)}</span>
                      <div>
                        <h3 className="font-semibold text-lg">
                          {(prediction as any).equipment?.name || 'Équipement inconnu'}
                        </h3>
                        <p className="text-sm opacity-75">
                          {(prediction as any).equipment?.type} • {(prediction as any).equipment?.location}
                        </p>
                      </div>
                    </div>
                    <Link 
                      href={`/equipment/${prediction.equipment_id}`}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Voir →
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-gray-600">Probabilité</div>
                      <div className="text-lg font-bold">
                        {(prediction.failure_probability * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Confiance</div>
                      <div className="text-lg font-bold">
                        {(prediction.confidence * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Prévu le</div>
                      <div className="text-lg font-bold">
                        {new Date(prediction.predicted_failure_time).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Délai</div>
                      <div className="text-lg font-bold">
                        {getTimeRemaining(prediction.predicted_failure_time)}
                      </div>
                    </div>
                  </div>

                  {/* Barre de progression */}
                  <div className="mb-2">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Niveau de risque</span>
                      <span>{Math.round(prediction.failure_probability * 100)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          prediction.alert_level === 'high' ? 'bg-red-500' :
                          prediction.alert_level === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${prediction.failure_probability * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Historique complet */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">Historique des Prédictions</h2>
          </div>
          
          {predictions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Équipement
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Niveau
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Probabilité
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date Prévue
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Délai
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {predictions.map(prediction => (
                    <tr key={prediction.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-gray-900">
                            {(prediction as any).equipment?.name || 'Inconnu'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {(prediction as any).equipment?.type}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          prediction.alert_level === 'high' ? 'bg-red-100 text-red-800' :
                          prediction.alert_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {getAlertIcon(prediction.alert_level)}
                          <span className="ml-1">
                            {prediction.alert_level === 'high' ? 'Élevé' :
                             prediction.alert_level === 'medium' ? 'Modéré' : 'Faible'}
                          </span>
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {(prediction.failure_probability * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-gray-500">
                          Confiance: {(prediction.confidence * 100).toFixed(1)}%
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {new Date(prediction.predicted_failure_time).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {getTimeRemaining(prediction.predicted_failure_time)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          prediction.is_active 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {prediction.is_active ? 'Active' : 'Résolue'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">🔮</div>
              <p className="text-gray-500 text-lg">Aucune prédiction disponible</p>
              <p className="text-gray-400 mt-1">
                Les prédictions générées par le modèle LSTM apparaîtront ici
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}