// app/components/DataSimulator.tsx
'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { PredictionService } from '@/lib/predictionService'
import { NotificationService } from '@/lib/notificationService'
import { AlertService } from '@/lib/alertService'
import { useAuth } from '../contexts/AuthContext' 

interface SimulationStats {
  totalGenerated: number
  predictionsCreated: number
  lastUpdate: string
  activeEquipment: number
  errors: number
}

export default function DataSimulator() {
  const { user } = useAuth()
  const [isSimulating, setIsSimulating] = useState(false)
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null)
  const [stats, setStats] = useState<SimulationStats>({
    totalGenerated: 0,
    predictionsCreated: 0,
    lastUpdate: 'Jamais',
    activeEquipment: 0,
    errors: 0
  })
  const [equipment, setEquipment] = useState<any[]>([])
  const [simulationSpeed, setSimulationSpeed] = useState(10)
  const [isMounted, setIsMounted] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    return () => setIsMounted(false)
  }, [])

  useEffect(() => {
    if (!isMounted) return
    
    const initializeData = async () => {
      await loadEquipment()
      await loadStats()
    }
    
    initializeData()
  }, [isMounted])

  const loadEquipment = useCallback(async () => {
    if (!isMounted) return
    
    try {
      const { data, error } = await supabase
        .from('equipment')
        .select('id, name, type, status')
        .order('name')
      
      if (error) {
        console.error('❌ Erreur chargement équipements:', error)
        return
      }
      
      if (data && isMounted) {
        setEquipment(data)
        setStats(prev => ({ ...prev, activeEquipment: data.length }))
        console.log(`✅ ${data.length} équipements chargés`)
      }
    } catch (error) {
      console.error('❌ Erreur chargement équipements:', error)
    }
  }, [isMounted])

  const loadStats = useCallback(async () => {
    if (!isMounted) return
    
    try {
      const { count: dataCount, error: dataError } = await supabase
        .from('sensor_data')
        .select('*', { count: 'exact', head: true })

      if (dataError) console.error('Erreur comptage données:', dataError)

      const { count: predictionCount, error: predError } = await supabase
        .from('predictions')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)

      if (predError) console.error('Erreur comptage prédictions:', predError)

      if (isMounted) {
        setStats(prev => ({
          ...prev,
          totalGenerated: dataCount || 0,
          predictionsCreated: predictionCount || 0,
          lastUpdate: new Date().toLocaleTimeString('fr-FR')
        }))
      }
    } catch (error) {
      console.error('❌ Erreur chargement stats:', error)
    }
  }, [isMounted])

  const generateRealisticSensorData = useCallback((equipment: any) => {
    const baseValues: any = {
      'Compresseur': { temp: 65, vib: 2.5, pressure: 125, hasPressure: true },
      'Moteur Electrique': { temp: 70, vib: 3.0, pressure: 0, hasPressure: false },
      'Pompe Hydraulique': { temp: 60, vib: 2.0, pressure: 85, hasPressure: true },
      'Générateur': { temp: 75, vib: 4.0, pressure: 0, hasPressure: false },
      'Ventilateur': { temp: 55, vib: 1.5, pressure: 0, hasPressure: false },
      'Système Transport': { temp: 62, vib: 2.8, pressure: 0, hasPressure: false },
      'Batterie': { temp: 45, vib: 0.5, pressure: 0, hasPressure: false },
      'Onduleur': { temp: 50, vib: 1.0, pressure: 0, hasPressure: false }
    }

    let base = baseValues['Moteur Electrique']
    for (const [key, value] of Object.entries(baseValues)) {
      if (equipment.type && equipment.type.includes(key)) {
        base = value
        break
      }
    }
    
    let statusMultiplier = 1.0
    if (equipment.status === 'critical') statusMultiplier = 1.8
    if (equipment.status === 'maintenance') statusMultiplier = 1.3

    const timeVariation = Math.sin(Date.now() / 60000) * 0.3

    const temperature = Math.max(-50, Math.min(500, 
      base.temp * statusMultiplier + (Math.random() * 8 - 4) + timeVariation * 5
    ))
    
    const vibration = Math.max(0, Math.min(100,
      base.vib * statusMultiplier + (Math.random() * 2 - 1) + timeVariation
    ))
    
    const pressure = base.hasPressure 
      ? Math.max(0, Math.min(1000,
          base.pressure * statusMultiplier + (Math.random() * 20 - 10) + timeVariation * 10
        ))
      : 0
    
    const rotation_speed = Math.max(0, Math.min(10000,
      2800 + (Math.random() * 400 - 200) + timeVariation * 50
    ))
    
    const voltage = Math.max(0, Math.min(1000,
      380 + (Math.random() * 10 - 5)
    ))

    return {
      equipment_id: equipment.id,
      timestamp: new Date().toISOString(),
      temperature: Number(temperature.toFixed(2)),
      vibration: Number(vibration.toFixed(2)),
      pressure: Number(pressure.toFixed(2)),
      rotation_speed: Number(rotation_speed.toFixed(2)),
      voltage: Number(voltage.toFixed(2))
    }
  }, [])

  const shouldGeneratePrediction = useCallback((equipment: any, sensorData: any): boolean => {
    const baseChance = equipment.status === 'critical' ? 0.4 : 0.2
    const tempRisk = sensorData.temperature > 80 ? 0.3 : sensorData.temperature > 70 ? 0.15 : 0
    const vibRisk = sensorData.vibration > 5 ? 0.4 : sensorData.vibration > 3 ? 0.2 : 0
    return Math.random() < (baseChance + tempRisk + vibRisk)
  }, [])

  const checkForSensorAlerts = useCallback(async (equipment: any, sensorData: any) => {
    if (!user) return

    try {
      const alerts = await AlertService.checkSensorAlerts(
        equipment.id, 
        sensorData, 
        user.id
      )
      
      if (alerts.length > 0) {
        console.log(`🚨 ${alerts.length} alerte(s) détectée(s) pour ${equipment.name}`)
      }
    } catch (error) {
      console.error(`❌ Erreur vérification alertes:`, error)
    }
  }, [user])

  const simulateData = useCallback(async () => {
    if (equipment.length === 0 || !isMounted) {
      console.log('⚠️  Aucun équipement à simuler')
      return
    }

    try {
      console.log(`🔄 Simulation des données pour ${equipment.length} équipements...`)

      let newPredictions = 0
      let newDataPoints = 0
      let errors = 0

      for (const item of equipment) {
        try {
          const sensorData = generateRealisticSensorData(item)
          
          const insertData = {
            equipment_id: item.id,
            timestamp: new Date().toISOString(),
            temperature: sensorData.temperature,
            vibration: sensorData.vibration,
            pressure: sensorData.pressure,
            rotation_speed: sensorData.rotation_speed,
            voltage: sensorData.voltage
          }

          const { data, error } = await supabase
            .from('sensor_data')
            .insert([insertData])

          if (error) {
            console.error(`❌ Erreur insertion pour ${item.name}:`, error.message)
            errors++
            continue
          }

          newDataPoints++
          console.log(`✅ Données insérées pour ${item.name}`)

          // Vérifier les alertes de capteurs
          await checkForSensorAlerts(item, sensorData)

          if (shouldGeneratePrediction(item, sensorData)) {
            try {
              // Utiliser la nouvelle méthode avec notifications
              if (user) {
                await PredictionService.generatePredictionWithNotification(
                  item.id, 
                  sensorData, 
                  user.id
                )
              } else {
                // Fallback à l'ancienne méthode si pas d'utilisateur
                await PredictionService.generatePrediction(item.id, sensorData)
              }
              console.log(`🔮 Prédiction générée pour ${item.name}`)
              newPredictions++
            } catch (predError) {
              console.error(`❌ Erreur prédiction pour ${item.name}:`, predError)
              errors++
            }
          }
        } catch (itemError) {
          console.error(`❌ Erreur sur l'équipement ${item.name}:`, itemError)
          errors++
        }
      }

      if (isMounted) {
        setStats(prev => ({
          ...prev,
          totalGenerated: prev.totalGenerated + newDataPoints,
          predictionsCreated: prev.predictionsCreated + newPredictions,
          errors: prev.errors + errors,
          lastUpdate: new Date().toLocaleTimeString('fr-FR')
        }))
      }

      console.log(`✅ Simulation terminée: ${newDataPoints} données, ${newPredictions} prédictions, ${errors} erreurs`)
      
    } catch (error) {
      console.error('❌ Erreur simulation globale:', error)
      if (isMounted) {
        setStats(prev => ({ ...prev, errors: prev.errors + 1 }))
      }
    }
  }, [equipment, generateRealisticSensorData, shouldGeneratePrediction, checkForSensorAlerts, user, isMounted])

  const startSimulation = useCallback(() => {
    if (intervalId || !isMounted) {
      stopSimulation()
      return
    }
    
    setIsSimulating(true)
    console.log(' Démarrage de la simulation...')
    
    simulateData()
    
    const id = setInterval(simulateData, simulationSpeed * 1000)
    setIntervalId(id)
  }, [intervalId, isMounted, simulateData, simulationSpeed])

  const stopSimulation = useCallback(() => {
    if (intervalId) {
      clearInterval(intervalId)
      setIntervalId(null)
    }
    if (isMounted) {
      setIsSimulating(false)
    }
    console.log('⏹️ Simulation arrêtée')
  }, [intervalId, isMounted])

  const handleSpeedChange = useCallback((speed: number) => {
    if (!isMounted) return
    
    setSimulationSpeed(speed)
    
    if (intervalId) {
      stopSimulation()
      startSimulation()
    }
  }, [intervalId, isMounted, startSimulation, stopSimulation])

  const generateSingleBatch = useCallback(async () => {
    if (!isSimulating && isMounted) {
      await simulateData()
    }
  }, [isSimulating, isMounted, simulateData])

  const reloadEquipment = useCallback(async () => {
    if (!isMounted) return
    
    await loadEquipment()
    await loadStats()
  }, [isMounted, loadEquipment, loadStats])

  // Nettoyage de l'intervalle
  useEffect(() => {
    return () => {
      if (intervalId) {
        clearInterval(intervalId)
      }
    }
  }, [intervalId])

  if (!isMounted) {
    return (
      <div className="fixed bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg border border-blue-200 max-w-sm">
        <div className="text-sm text-gray-500">Chargement...</div>
      </div>
    )
  }

  return (
    <>
      {/* Version normale */}
      {!isMinimized && (
        <div className="fixed bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg border border-blue-200 max-w-sm z-40">
          {/* En-tête avec bouton de minimisation */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isSimulating ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-sm font-medium">
                {isSimulating ? 'Simulation en cours' : 'Simulation arrêtée'}
              </span>
            </div>
            
            <button
              onClick={() => setIsMinimized(true)}
              className="p-1 text-gray-500 hover:text-gray-700 transition-colors"
              title="Réduire"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          {/* Contrôle de vitesse */}
          <div className="mb-3">
            <label className="block text-xs text-gray-600 mb-1">
              Vitesse: {simulationSpeed}s
            </label>
            <div className="flex space-x-1">
              {[5, 10, 30, 60].map((speed) => (
                <button
                  key={speed}
                  onClick={() => handleSpeedChange(speed)}
                  className={`flex-1 py-1 text-xs rounded ${
                    simulationSpeed === speed
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {speed}s
                </button>
              ))}
            </div>
          </div>

          {/* Statistiques en temps réel */}
          <div className="grid grid-cols-2 gap-2 text-xs mb-3">
            <div className="bg-blue-50 p-2 rounded">
              <div className="font-medium text-blue-700">{stats.totalGenerated}</div>
              <div className="text-blue-600">Données</div>
            </div>
            <div className="bg-green-50 p-2 rounded">
              <div className="font-medium text-green-700">{stats.predictionsCreated}</div>
              <div className="text-green-600">Prédictions</div>
            </div>
            <div className="bg-purple-50 p-2 rounded">
              <div className="font-medium text-purple-700">{stats.activeEquipment}</div>
              <div className="text-purple-600">Équipements</div>
            </div>
            <div className="bg-orange-50 p-2 rounded">
              <div className="font-medium text-orange-700">{stats.lastUpdate}</div>
              <div className="text-orange-600">Dernière MAJ</div>
            </div>
            {stats.errors > 0 && (
              <div className="bg-red-50 p-2 rounded col-span-2">
                <div className="font-medium text-red-700">{stats.errors}</div>
                <div className="text-red-600">Erreurs</div>
              </div>
            )}
          </div>

          {/* Boutons d'action */}
          <div className="flex space-x-2 mb-2">
            {!isSimulating && (
              <button
                onClick={generateSingleBatch}
                className="flex-1 py-2 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 transition-colors"
              >
                🎲 Lot Manuel
              </button>
            )}
            <button
              onClick={reloadEquipment}
              className="flex-1 py-2 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700 transition-colors"
            >
              🔄 Recharger
            </button>
          </div>

          {/* Bouton principal de simulation */}
          <div className="mb-2">
            <button
              onClick={isSimulating ? stopSimulation : startSimulation}
              className={`w-full py-2 rounded text-sm font-medium transition-colors ${
                isSimulating 
                  ? 'bg-red-600 text-white hover:bg-red-700' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isSimulating ? '⏹️ Arrêter la Simulation' : ' Démarrer la Simulation'}
            </button>
          </div>

          <p className="text-xs text-gray-500 mt-2">
            {equipment.length} équipements chargés
            {user && ` • Connecté: ${user.email?.split('@')[0]}`}
          </p>
        </div>
      )}

      {/* Version minimisée - Barre en bas avec flèche */}
      {isMinimized && (
        <div className="fixed bottom-0 left-0 right-0 bg-blue-600 text-white p-2 z-40 shadow-lg">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center space-x-3">
              <div className={`w-2 h-2 rounded-full ${isSimulating ? 'bg-green-400 animate-pulse' : 'bg-gray-300'}`} />
              <span className="text-sm font-medium">
                Simulateur {isSimulating ? 'en cours' : 'arrêté'}
              </span>
              <div className="flex items-center space-x-4 text-xs opacity-90">
                <span>Données: {stats.totalGenerated}</span>
                <span>Prédictions: {stats.predictionsCreated}</span>
                <span>Équipements: {stats.activeEquipment}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {/* Bouton pour arrêter/relancer même minimisé */}
              <button
                onClick={isSimulating ? stopSimulation : startSimulation}
                className={`px-3 py-1 text-xs rounded transition-colors ${
                  isSimulating 
                    ? 'bg-red-500 hover:bg-red-600' 
                    : 'bg-green-500 hover:bg-green-600'
                }`}
              >
                {isSimulating ? '⏹️ Arrêter' : '▶️ Démarrer'}
              </button>
              
              {/* Bouton pour réafficher */}
              <button
                onClick={() => setIsMinimized(false)}
                className="p-1 text-white hover:bg-blue-700 rounded transition-colors"
                title="Ouvrir le simulateur"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}