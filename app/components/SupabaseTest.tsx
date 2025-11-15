'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Equipment } from '@/lib/types'

export default function SupabaseTest() {
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const testConnection = async () => {
      try {
        const { data, error } = await supabase
          .from('equipment')
          .select('*')
          .limit(5)

        if (error) {
          setError(error.message)
        } else {
          setEquipment(data || [])
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    testConnection()
  }, [])

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">Test Connexion Supabase</h3>
        <div className="animate-pulse space-y-2">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">
        Test Connexion Supabase - {error ? '❌ Erreur' : '✅ Connecté'}
      </h3>
      
      {error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">Erreur de connexion</p>
          <p className="text-red-600 text-sm mt-1">{error}</p>
          <p className="text-red-600 text-sm mt-2">
            Vérifiez vos variables d&apos;environnement dans .env.local
          </p>
        </div>
      ) : (
        <div>
          <p className="text-green-600 mb-4">
            ✅ Connexion réussie - {equipment.length} équipement(s) trouvé(s)
          </p>
          <div className="space-y-2">
            {equipment.map((item) => (
              <div key={item.id} className="flex justify-between items-center p-2 border rounded">
                <span className="font-medium">{item.name}</span>
                <span className={`px-2 py-1 rounded text-xs ${
                  item.status === 'operational' ? 'bg-green-100 text-green-800' :
                  item.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}