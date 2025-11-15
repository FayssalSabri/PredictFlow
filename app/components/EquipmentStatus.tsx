'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Equipment } from '@/lib/types'

export default function EquipmentStatus() {
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEquipment = async () => {
      const { data, error } = await supabase
        .from('equipment')
        .select('*')
        .order('name')

      if (error) {
        console.error('Error fetching equipment:', error)
      } else {
        setEquipment(data || [])
      }
      setLoading(false)
    }

    fetchEquipment()
  }, [])

  const statusCounts = equipment.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Statut des Équipements</h2>
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex justify-between items-center p-3 border rounded-lg">
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-32"></div>
                <div className="h-3 bg-gray-200 rounded w-24"></div>
              </div>
              <div className="h-6 bg-gray-200 rounded w-20"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Statut des Équipements</h2>
        <span className="text-sm text-gray-600">{equipment.length} équipement(s)</span>
      </div>

      {/* Résumé des statuts */}
      <div className="grid grid-cols-3 gap-2 mb-6">
        <div className="text-center p-2 bg-green-50 rounded">
          <div className="text-lg font-bold text-green-600">{statusCounts.operational || 0}</div>
          <div className="text-xs text-green-600">Opérationnel</div>
        </div>
        <div className="text-center p-2 bg-yellow-50 rounded">
          <div className="text-lg font-bold text-yellow-600">{statusCounts.maintenance || 0}</div>
          <div className="text-xs text-yellow-600">Maintenance</div>
        </div>
        <div className="text-center p-2 bg-red-50 rounded">
          <div className="text-lg font-bold text-red-600">{statusCounts.critical || 0}</div>
          <div className="text-xs text-red-600">Critique</div>
        </div>
      </div>

      {/* Liste des équipements */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {equipment.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h3 className="font-medium text-gray-900">{item.name}</h3>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {item.type}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{item.location}</p>
              {item.last_maintenance && (
                <p className="text-xs text-gray-500 mt-1">
                  Dernière maintenance: {new Date(item.last_maintenance).toLocaleDateString('fr-FR')}
                </p>
              )}
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              item.status === 'operational' ? 'bg-green-100 text-green-800 border border-green-200' :
              item.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
              'bg-red-100 text-red-800 border border-red-200 animate-pulse'
            }`}>
              {item.status === 'operational' ? 'Opérationnel' :
               item.status === 'maintenance' ? 'En Maintenance' : 'Critique'}
            </span>
          </div>
        ))}
        
        {equipment.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>Aucun équipement trouvé</p>
            <p className="text-sm mt-1">Ajoutez des équipements dans Supabase</p>
          </div>
        )}
      </div>
    </div>
  )
}