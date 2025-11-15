import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Equipment } from '@/lib/types'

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

  // CORRECTION : Vérifier que equipment est un tableau avant d'utiliser reduce
  const statusCounts = equipment?.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1
    return acc
  }, {} as Record<string, number>) || {}

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gestion des Équipements</h1>
              <p className="text-gray-600 mt-1">
                Surveillez et gérez tous vos équipements industriels
              </p>
            </div>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              + Ajouter un équipement
            </button>
          </div>

          {/* Statistiques rapides */}
          <div className="grid grid-cols-4 gap-4 mt-6">
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="text-2xl font-bold text-gray-900">{equipment?.length || 0}</div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-green-200">
              <div className="text-2xl font-bold text-green-600">{statusCounts.operational || 0}</div>
              <div className="text-sm text-green-600">Opérationnel</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-yellow-200">
              <div className="text-2xl font-bold text-yellow-600">{statusCounts.maintenance || 0}</div>
              <div className="text-sm text-yellow-600">Maintenance</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-red-200">
              <div className="text-2xl font-bold text-red-600">{statusCounts.critical || 0}</div>
              <div className="text-sm text-red-600">Critique</div>
            </div>
          </div>
        </div>

        {/* Liste des équipements */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">Liste des Équipements</h2>
          </div>

          <div className="overflow-hidden">
            {!equipment || equipment.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">🏭</div>
                <p className="text-gray-500 text-lg">Aucun équipement trouvé</p>
                <p className="text-gray-400 mt-1">Commencez par ajouter vos premiers équipements</p>
              </div>
            ) : (
              <div className="divide-y">
                {equipment.map((item) => (
                  <EquipmentCard key={item.id} equipment={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function EquipmentCard({ equipment }: { equipment: Equipment }) {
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

  return (
    <div className="p-6 hover:bg-gray-50 transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-xl">
                {equipment.type.includes('Compresseur') ? '💨' :
                 equipment.type.includes('Moteur') ? '⚙️' :
                 equipment.type.includes('Pompe') ? '💧' :
                 equipment.type.includes('Générateur') ? '⚡' :
                 equipment.type.includes('Ventilateur') ? '🌬️' : '🏭'}
              </span>
            </div>
          </div>
          
          <div>
            <Link 
              href={`/equipment/${equipment.id}`}
              className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors"
            >
              {equipment.name}
            </Link>
            <div className="flex items-center space-x-3 mt-1">
              <span className="text-sm text-gray-600">{equipment.type}</span>
              <span className="text-gray-300">•</span>
              <span className="text-sm text-gray-600">📍 {equipment.location}</span>
              <span className="text-gray-300">•</span>
              <span className="text-sm text-gray-600">
                Installé le {new Date(equipment.installation_date).toLocaleDateString('fr-FR')}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(equipment.status)} ${
            equipment.status === 'critical' ? 'animate-pulse' : ''
          }`}>
            {getStatusText(equipment.status)}
          </span>
          
          <Link 
            href={`/equipment/${equipment.id}`}
            className="text-blue-600 hover:text-blue-800 font-medium text-sm"
          >
            Voir détails →
          </Link>
        </div>
      </div>

      {equipment.last_maintenance && (
        <div className="mt-3 flex items-center text-sm text-gray-600">
          <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
          Dernière maintenance: {new Date(equipment.last_maintenance).toLocaleDateString('fr-FR')}
        </div>
      )}
    </div>
  )
}