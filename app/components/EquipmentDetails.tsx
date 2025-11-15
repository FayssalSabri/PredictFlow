'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Equipment, SensorData, Prediction, MaintenanceLog } from '@/lib/types'
import SensorChart from './SensorChart'
import PredictionList from './PredictionList'
import MaintenanceHistory from './MaintenanceHistory'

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-green-100 text-green-800 border-green-200'
      case 'maintenance': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'critical': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'operational': return 'Opérationnel'
      case 'maintenance': return 'En Maintenance'
      case 'critical': return 'Critique'
      default: return 'Inconnu'
    }
  }

  const getEquipmentIcon = (type: string) => {
    return type.includes('Compresseur') ? '💨' :
           type.includes('Moteur') ? '⚙️' :
           type.includes('Pompe') ? '💧' :
           type.includes('Générateur') ? '⚡' :
           type.includes('Ventilateur') ? '🌬️' : '🏭'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* En-tête */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center space-x-4">
            <Link 
              href="/equipment"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              ← Retour à la liste
            </Link>
            <div className="h-6 w-px bg-gray-300"></div>
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{getEquipmentIcon(equipment.type)}</span>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{equipment.name}</h1>
                <p className="text-gray-600">{equipment.type} • {equipment.location}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* En-tête de l'équipement */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center">
                <span className="text-3xl">{getEquipmentIcon(equipment.type)}</span>
              </div>
              <div>
                <h2 className="text-xl font-semibold">{equipment.name}</h2>
                <p className="text-gray-600">{equipment.type}</p>
                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                  <span>📍 {equipment.location}</span>
                  <span>•</span>
                  <span>📅 Installé le {new Date(equipment.installation_date).toLocaleDateString('fr-FR')}</span>
                  {equipment.last_maintenance && (
                    <>
                      <span>•</span>
                      <span>🔧 Dernière maintenance: {new Date(equipment.last_maintenance).toLocaleDateString('fr-FR')}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className={`px-4 py-2 rounded-full text-sm font-medium border ${getStatusColor(equipment.status)} ${
                equipment.status === 'critical' ? 'animate-pulse' : ''
              }`}>
                {getStatusText(equipment.status)}
              </span>
              <div className="mt-2 text-sm text-gray-500">
                Mis à jour: {new Date(equipment.updated_at).toLocaleDateString('fr-FR')}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'overview', name: 'Vue d\'ensemble', icon: '📊' },
                { id: 'sensors', name: 'Capteurs', icon: '📈' },
                { id: 'predictions', name: 'Prédictions', icon: '🪄' },
                { id: 'maintenance', name: 'Maintenance', icon: '🔧' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Contenu des onglets */}
          <div className="p-6">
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
  )
}

// Composant pour l'onglet Vue d'ensemble (SÉCURISÉ)
function OverviewTab({ 
  equipment, 
  sensorData = [], 
  predictions = [], 
  maintenanceLogs = []
}: any) {
  // SÉCURISATION : toujours initialiser les tableaux
  const safeSensorData = Array.isArray(sensorData) ? sensorData : []
  const safePredictions = Array.isArray(predictions) ? predictions : []
  const safeMaintenanceLogs = Array.isArray(maintenanceLogs) ? maintenanceLogs : []

  // Calculs SÉCURISÉS
  const avgTemperature = safeSensorData.length > 0 
    ? safeSensorData.reduce((sum, data) => sum + (data.temperature || 0), 0) / safeSensorData.length 
    : 0

  const maxVibration = safeSensorData.length > 0 
    ? Math.max(...safeSensorData.map(data => data.vibration || 0)) 
    : 0

  const activePredictions = safePredictions.filter(p => p && p.is_active)
  const latestMaintenance = safeMaintenanceLogs[0]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Statistiques principales */}
      <div className="lg:col-span-2 grid grid-cols-2 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="text-2xl font-bold text-blue-600">{safeSensorData.length}</div>
          <div className="text-sm text-blue-700">Points de données</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="text-2xl font-bold text-green-600">{avgTemperature.toFixed(1)}°C</div>
          <div className="text-sm text-green-700">Température moyenne</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <div className="text-2xl font-bold text-yellow-600">{maxVibration.toFixed(1)}</div>
          <div className="text-sm text-yellow-700">Vibration max (mm/s)</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <div className="text-2xl font-bold text-purple-600">{activePredictions.length}</div>
          <div className="text-sm text-purple-700">Alertes actives</div>
        </div>
      </div>

      {/* Dernières activités */}
      <div className="bg-gray-50 p-4 rounded-lg border">
        <h3 className="font-semibold mb-3">Dernières activités</h3>
        <div className="space-y-3">
          {latestMaintenance && (
            <div className="flex items-center space-x-3">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              <div>
                <p className="text-sm font-medium">Maintenance effectuée</p>
                <p className="text-xs text-gray-500">
                  {new Date(latestMaintenance.performed_at).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>
          )}
          
          {safeSensorData.length > 0 && (
            <div className="flex items-center space-x-3">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              <div>
                <p className="text-sm font-medium">Donnée capteur reçue</p>
                <p className="text-xs text-gray-500">
                  {new Date(safeSensorData[0].timestamp).toLocaleTimeString('fr-FR')}
                </p>
              </div>
            </div>
          )}

          {activePredictions.length > 0 && (
            <div className="flex items-center space-x-3">
              <span className="w-2 h-2 bg-red-500 rounded-full"></span>
              <div>
                <p className="text-sm font-medium">Nouvelle prédiction</p>
                <p className="text-xs text-gray-500">
                  {activePredictions.length} alerte(s) active(s)
                </p>
              </div>
            </div>
          )}

          {safeSensorData.length === 0 && activePredictions.length === 0 && !latestMaintenance && (
            <div className="text-center py-4 text-gray-500">
              <p className="text-sm">Aucune activité récente</p>
            </div>
          )}
        </div>
      </div>

      {/* Graphique miniatures des capteurs */}
      <div className="lg:col-span-3">
        <h3 className="font-semibold mb-4">Tendances récentes</h3>
        <div className="bg-white p-4 rounded-lg border">
          {safeSensorData.length > 0 ? (
            <>
              <p className="text-gray-500 text-sm">
                Les graphiques détaillés sont disponibles dans l'onglet "Capteurs"
              </p>
              <div className="mt-2 grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-blue-600">
                    {safeSensorData[0]?.temperature?.toFixed(1) || '0'}°C
                  </div>
                  <div className="text-xs text-gray-500">Température actuelle</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-green-600">
                    {safeSensorData[0]?.vibration?.toFixed(1) || '0'}
                  </div>
                  <div className="text-xs text-gray-500">Vibration actuelle</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-purple-600">
                    {safeSensorData[0]?.rotation_speed || '0'}
                  </div>
                  <div className="text-xs text-gray-500">RPM actuel</div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-4 text-gray-500">
              <p>Aucune donnée de capteur disponible</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}