import { Prediction } from '@/lib/types'

interface PredictionListProps {
  predictions: Prediction[]
  equipmentName: string
}

export default function PredictionList({ predictions, equipmentName }: PredictionListProps) {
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
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h3 className="text-lg font-semibold">Prédictions de Défaillance</h3>
        <p className="text-gray-600 text-sm">
          Analyse prédictive pour {equipmentName}
        </p>
      </div>

      {/* Alertes actives */}
      {activePredictions.length > 0 && (
        <div>
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
            <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
            Alertes Actives ({activePredictions.length})
          </h4>
          <div className="space-y-3">
            {activePredictions.map(prediction => (
              <div 
                key={prediction.id}
                className={`p-4 border rounded-lg ${getAlertColor(prediction.alert_level)} transition-all hover:shadow-md`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <span className="text-xl mt-1">{getAlertIcon(prediction.alert_level)}</span>
                    <div>
                      <h5 className="font-semibold">
                        Risque de défaillance {prediction.alert_level === 'high' ? 'élevé' : prediction.alert_level === 'medium' ? 'modéré' : 'faible'}
                      </h5>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-sm">
                        <div>
                          <span className="font-medium">Probabilité:</span>
                          <span className="ml-2">{(prediction.failure_probability * 100).toFixed(1)}%</span>
                        </div>
                        <div>
                          <span className="font-medium">Confiance:</span>
                          <span className="ml-2">{(prediction.confidence * 100).toFixed(1)}%</span>
                        </div>
                        <div>
                          <span className="font-medium">Prévu le:</span>
                          <span className="ml-2">
                            {new Date(prediction.predicted_failure_time).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                        <div>
                          <span className="font-medium">Délai:</span>
                          <span className="ml-2 font-semibold">
                            {getTimeRemaining(prediction.predicted_failure_time)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Barre de progression du risque */}
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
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

      {/* Historique des prédictions */}
      <div>
        <h4 className="font-semibold text-gray-900 mb-4">Historique des Prédictions</h4>
        
        {historicalPredictions.length > 0 ? (
          <div className="bg-white border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date Prédiction
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Niveau
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Probabilité
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Confiance
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date Prévue
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Statut
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {historicalPredictions.map(prediction => (
                  <tr key={prediction.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {new Date(prediction.prediction_timestamp).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-4 py-3 text-sm">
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
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {(prediction.failure_probability * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {(prediction.confidence * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {new Date(prediction.predicted_failure_time).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        Résolu
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-4">📊</div>
            <p>Aucune prédiction historique</p>
            <p className="text-sm mt-1">
              L'historique des prédictions résolues apparaîtra ici
            </p>
          </div>
        )}
      </div>

      {predictions.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">🔮</div>
          <p className="text-lg">Aucune prédiction disponible</p>
          <p className="text-sm mt-1">
            Les prédictions générées par le modèle LSTM apparaîtront ici
          </p>
        </div>
      )}
    </div>
  )
}