import { MaintenanceLog } from '@/lib/types'

interface MaintenanceHistoryProps {
  maintenanceLogs: MaintenanceLog[]
}

export default function MaintenanceHistory({ maintenanceLogs }: MaintenanceHistoryProps) {
  const getMaintenanceTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'préventive':
      case 'preventive':
        return 'bg-green-100 text-green-800'
      case 'corrective':
      case 'réparation corrective':
        return 'bg-yellow-100 text-yellow-800'
      case 'prédictive':
      case 'predictive':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getMaintenanceIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'préventive':
      case 'preventive':
        return '🛡️'
      case 'corrective':
      case 'réparation corrective':
        return '🔧'
      case 'prédictive':
      case 'predictive':
        return '🔮'
      default:
        return '⚙️'
    }
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h3 className="text-lg font-semibold">Historique de Maintenance</h3>
        <p className="text-gray-600 text-sm">
          Suivi des interventions et maintenances effectuées
        </p>
      </div>

      {/* Statistiques */}
      {maintenanceLogs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border text-center">
            <div className="text-2xl font-bold text-gray-900">{maintenanceLogs.length}</div>
            <div className="text-sm text-gray-600">Interventions totales</div>
          </div>
          <div className="bg-white p-4 rounded-lg border text-center">
            <div className="text-2xl font-bold text-green-600">
              {maintenanceLogs.filter(log => 
                log.maintenance_type.toLowerCase().includes('préventive') || 
                log.maintenance_type.toLowerCase().includes('preventive')
              ).length}
            </div>
            <div className="text-sm text-green-600">Maintenances préventives</div>
          </div>
          <div className="bg-white p-4 rounded-lg border text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {maintenanceLogs.filter(log => 
                log.maintenance_type.toLowerCase().includes('corrective')
              ).length}
            </div>
            <div className="text-sm text-yellow-600">Réparations correctives</div>
          </div>
          <div className="bg-white p-4 rounded-lg border text-center">
            <div className="text-2xl font-bold text-blue-600">
              {maintenanceLogs.reduce((total, log) => total + (log.duration_minutes || 0), 0)}
            </div>
            <div className="text-sm text-blue-600">Minutes totales</div>
          </div>
        </div>
      )}

      {/* Liste des maintenances */}
      {maintenanceLogs.length > 0 ? (
        <div className="space-y-4">
          {maintenanceLogs.map((log, index) => (
            <div key={log.id} className="bg-white border rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      <span className="text-xl">{getMaintenanceIcon(log.maintenance_type)}</span>
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="text-lg font-semibold text-gray-900">{log.maintenance_type}</h4>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getMaintenanceTypeColor(log.maintenance_type)}`}>
                        {log.maintenance_type}
                      </span>
                    </div>
                    
                    {log.description && (
                      <p className="text-gray-600 mb-3">{log.description}</p>
                    )}
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Date:</span>
                        <span className="ml-2">
                          {new Date(log.performed_at).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      
                      {log.technician && (
                        <div>
                          <span className="font-medium">Technicien:</span>
                          <span className="ml-2">{log.technician}</span>
                        </div>
                      )}
                      
                      {log.duration_minutes && (
                        <div>
                          <span className="font-medium">Durée:</span>
                          <span className="ml-2">{log.duration_minutes} min</span>
                        </div>
                      )}
                      
                      {log.cost && (
                        <div>
                          <span className="font-medium">Coût:</span>
                          <span className="ml-2">{log.cost} €</span>
                        </div>
                      )}
                    </div>
                    
                    {log.next_scheduled_maintenance && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center space-x-2 text-sm text-blue-700">
                          <span>📅</span>
                          <span>
                            Prochaine maintenance prévue: {' '}
                            {new Date(log.next_scheduled_maintenance).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="text-right text-sm text-gray-500">
                  <div>#{maintenanceLogs.length - index}</div>
                  <div className="mt-1">
                    {new Date(log.performed_at).toLocaleTimeString('fr-FR')}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">🔧</div>
          <p className="text-lg">Aucun historique de maintenance</p>
          <p className="text-sm mt-1">
            Les interventions de maintenance apparaîtront ici
          </p>
        </div>
      )}

      {/* CTA pour ajouter une maintenance */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
        <h4 className="font-semibold text-blue-800 mb-2">
          Planifier une maintenance
        </h4>
        <p className="text-blue-700 text-sm mb-4">
          Ajoutez une nouvelle intervention de maintenance préventive ou corrective
        </p>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          + Nouvelle Maintenance
        </button>
      </div>
    </div>
  )
}