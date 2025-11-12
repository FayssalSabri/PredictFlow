// 'use client'
// import { useState } from 'react'
// import { PredictionService } from '@/lib/predictionService'

// export default function TestLSTM() {
//   const [result, setResult] = useState<any>(null)
//   const [loading, setLoading] = useState(false)
//   const [modelStatus, setModelStatus] = useState<any>(null)

//   const testPrediction = async () => {
//     setLoading(true)
//     try {
//       // Données de test pour un équipement
//       const testData = {
//         temperature: 75.5,
//         vibration: 4.2,
//         pressure: 120.8,
//         rotation_speed: 2850,
//         voltage: 385.2
//       }

//       // Utiliser un équipement existant de votre base
//       const equipmentId = '834e8896-df51-4608-8b0f-dc3b70ecf296' // Remplacez par un ID réel
      
//       const prediction = await PredictionService.generatePrediction(equipmentId, testData)
//       setResult(prediction)
//     } catch (error) {
//       setResult({ error: error instanceof Error ? error.message : 'Erreur inconnue' })
//     } finally {
//       setLoading(false)
//     }
//   }

//   const checkModelStatus = async () => {
//     try {
//       const status = await PredictionService.getModelStatus()
//       setModelStatus(status)
//     } catch (error) {
//       setModelStatus({ error: error instanceof Error ? error.message : 'Erreur inconnue' })
//     }
//   }

//   return (
//     <div className="bg-white p-6 rounded-lg shadow-md border">
//       <h3 className="text-lg font-semibold mb-4">🧪 Test API LSTM</h3>
      
//       <div className="space-y-4">
//         <div className="flex space-x-4">
//           <button
//             onClick={testPrediction}
//             disabled={loading}
//             className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
//           >
//             {loading ? 'Test en cours...' : 'Tester Prédiction'}
//           </button>
          
//           <button
//             onClick={checkModelStatus}
//             className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
//           >
//             Statut Modèle
//           </button>
//         </div>

//         {modelStatus && (
//           <div className="p-4 bg-green-50 border border-green-200 rounded">
//             <h4 className="font-semibold mb-2">📊 Statut du Modèle LSTM</h4>
//             <pre className="text-sm">{JSON.stringify(modelStatus, null, 2)}</pre>
//           </div>
//         )}

//         {result && (
//           <div className={`p-4 rounded border ${
//             result.error ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200'
//           }`}>
//             <h4 className="font-semibold mb-2">
//               {result.error ? '❌ Erreur' : '✅ Résultat Prédiction'}
//             </h4>
//             <pre className="text-sm">{JSON.stringify(result, null, 2)}</pre>
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }

'use client'
import { useState, useEffect } from 'react'
import { PredictionService } from '@/lib/predictionService'
import { supabase } from '@/lib/supabase'

interface Equipment {
  id: string
  name: string
  type: string
}

export default function TestLSTM() {
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [modelStatus, setModelStatus] = useState<any>(null)
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [selectedEquipment, setSelectedEquipment] = useState<string>('')
  const [testData, setTestData] = useState({
    temperature: 75.5,
    vibration: 4.2,
    pressure: 120.8,
    rotation_speed: 2850,
    voltage: 385.2
  })

  // Charger la liste des équipements
  useEffect(() => {
    const loadEquipment = async () => {
      const { data } = await supabase
        .from('equipment')
        .select('id, name, type')
        .order('name')
      
      if (data && data.length > 0) {
        setEquipment(data)
        setSelectedEquipment(data[0].id)
      }
    }
    
    loadEquipment()
    checkModelStatus()
  }, [])

  const checkModelStatus = async () => {
    try {
      const status = await PredictionService.getModelStatus()
      setModelStatus(status)
    } catch (error) {
      setModelStatus({ error: error instanceof Error ? error.message : 'Erreur inconnue' })
    }
  }

  const testPrediction = async () => {
    if (!selectedEquipment) {
      setResult({ error: 'Veuillez sélectionner un équipement' })
      return
    }

    setLoading(true)
    setResult(null)
    
    try {
      console.log('🎯 Début test prédiction...')
      
      const prediction = await PredictionService.generatePrediction(selectedEquipment, testData)
      setResult({ success: true, prediction })
      
      console.log('✅ Prédiction réussie:', prediction)
    } catch (error) {
      console.error('❌ Erreur prédiction:', error)
      setResult({ 
        error: error instanceof Error ? error.message : 'Erreur inconnue',
        details: error 
      })
    } finally {
      setLoading(false)
    }
  }

  const generateRandomData = () => {
    setTestData({
      temperature: Number((65 + Math.random() * 20).toFixed(1)), // 65-85°C
      vibration: Number((1 + Math.random() * 8).toFixed(1)),     // 1-9 mm/s
      pressure: Number((80 + Math.random() * 60).toFixed(1)),    // 80-140 bar
      rotation_speed: Number((2500 + Math.random() * 1000).toFixed(0)), // 2500-3500 RPM
      voltage: Number((375 + Math.random() * 30).toFixed(1))     // 375-405 V
    })
  }

  const selectedEq = equipment.find(eq => eq.id === selectedEquipment)

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-blue-200">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        🧪 Test API LSTM
        {modelStatus && (
          <span className={`ml-2 text-xs px-2 py-1 rounded ${
            modelStatus.status === 'active' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-yellow-100 text-yellow-800'
          }`}>
            {modelStatus.status || 'loading...'}
          </span>
        )}
      </h3>
      
      <div className="space-y-4">
        {/* Sélection équipement */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Équipement de test:
          </label>
          <select
            value={selectedEquipment}
            onChange={(e) => setSelectedEquipment(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md"
          >
            {equipment.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.name} ({eq.type})
              </option>
            ))}
          </select>
        </div>

        {/* Données de test */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(testData).map(([key, value]) => (
            <div key={key}>
              <label className="block text-xs text-gray-600 mb-1 capitalize">
                {key.replace('_', ' ')}:
              </label>
              <input
                type="number"
                value={value}
                onChange={(e) => setTestData(prev => ({
                  ...prev,
                  [key]: Number(e.target.value)
                }))}
                className="w-full p-1 text-sm border border-gray-300 rounded"
                step={key.includes('temperature') || key.includes('vibration') ? 0.1 : 1}
              />
            </div>
          ))}
        </div>

        {/* Boutons d'action */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={testPrediction}
            disabled={loading || !selectedEquipment}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Traitement LSTM...
              </>
            ) : (
              '🎯 Tester Prédiction'
            )}
          </button>
          
          <button
            onClick={generateRandomData}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            🎲 Données Aléatoires
          </button>
          
          <button
            onClick={checkModelStatus}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            📊 Statut Modèle
          </button>
        </div>

        {/* Résultats */}
        {result && (
          <div className={`p-4 rounded border ${
            result.error ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
          }`}>
            <h4 className="font-semibold mb-2 flex items-center">
              {result.error ? (
                <>❌ Erreur lors du test</>
              ) : (
                <>✅ Prédiction LSTM Réussie</>
              )}
            </h4>
            
            {result.error ? (
              <div className="text-sm">
                <p className="text-red-700">{result.error}</p>
                {result.details && (
                  <pre className="mt-2 text-xs bg-red-100 p-2 rounded">
                    {JSON.stringify(result.details, null, 2)}
                  </pre>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Probabilité:</span>
                    <div className="text-lg font-bold text-blue-600">
                      {(result.prediction.failureProbability * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <span className="font-medium">Confiance:</span>
                    <div className="text-lg font-bold text-green-600">
                      {(result.prediction.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <span className="font-medium">Niveau:</span>
                    <div className={`text-lg font-bold ${
                      result.prediction.alertLevel === 'high' ? 'text-red-600' :
                      result.prediction.alertLevel === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                    }`}>
                      {result.prediction.alertLevel === 'high' ? 'Élevé' :
                       result.prediction.alertLevel === 'medium' ? 'Moyen' : 'Faible'}
                    </div>
                  </div>
                  <div>
                    <span className="font-medium">Prévu le:</span>
                    <div className="text-sm font-medium">
                      {new Date(result.prediction.predictedTime).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>

                {/* Facteurs de risque */}
                <div>
                  <h5 className="font-medium mb-1">📈 Facteurs de Risque:</h5>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-blue-50 p-2 rounded">
                      <div>Anomalie: {(result.prediction.factors.anomalyScore * 100).toFixed(1)}%</div>
                    </div>
                    <div className="bg-green-50 p-2 rounded">
                      <div>Temporal: {(result.prediction.factors.temporalPattern * 100).toFixed(1)}%</div>
                    </div>
                    <div className="bg-purple-50 p-2 rounded">
                      <div>Historique: {(result.prediction.factors.equipmentHistory * 100).toFixed(1)}%</div>
                    </div>
                  </div>
                </div>

                {/* Recommandations */}
                <div>
                  <h5 className="font-medium mb-1">💡 Recommandations:</h5>
                  <ul className="text-sm space-y-1">
                    {result.prediction.recommendations.map((rec: string, index: number) => (
                      <li key={index} className="flex items-start">
                        <span className="mr-2">•</span>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Données brutes (débug) */}
                <details className="text-xs">
                  <summary className="cursor-pointer text-gray-600">Données brutes (débug)</summary>
                  <pre className="mt-2 bg-gray-100 p-2 rounded overflow-auto">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </details>
              </div>
            )}
          </div>
        )}

        {/* Statut du modèle */}
        {modelStatus && !result && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded">
            <h4 className="font-semibold mb-2">📊 Statut du Modèle LSTM</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium">Version:</span>
                <div>{modelStatus.model?.version}</div>
              </div>
              <div>
                <span className="font-medium">Précision:</span>
                <div>{modelStatus.performance?.accuracy}</div>
              </div>
              <div>
                <span className="font-medium">Entraînement:</span>
                <div>{modelStatus.model?.trainingDate}</div>
              </div>
              <div>
                <span className="font-medium">Statut:</span>
                <div className={`font-medium ${
                  modelStatus.status === 'active' ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {modelStatus.status}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}