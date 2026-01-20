import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Equipment, SensorData, Prediction, MaintenanceLog } from '@/lib/types'
import EquipmentDetails from '../../components/EquipmentDetails'
import ProtectedRoute from '../../components/ProtectedRoute'

async function getEquipment(id: string): Promise<Equipment | null> {
  const { data, error } = await supabase
    .from('equipment')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) {
    return null
  }

  return data
}

async function getSensorData(equipmentId: string): Promise<SensorData[]> {
  const { data, error } = await supabase
    .from('sensor_data')
    .select('*')
    .eq('equipment_id', equipmentId)
    .order('timestamp', { ascending: false })
    .limit(50)

  if (error) {
    console.error('Error fetching sensor data:', error)
    return []
  }

  return data || []
}

async function getPredictions(equipmentId: string): Promise<Prediction[]> {
  const { data, error } = await supabase
    .from('predictions')
    .select('*')
    .eq('equipment_id', equipmentId)
    .order('predicted_failure_time', { ascending: true })
    .limit(10)

  if (error) {
    console.error('Error fetching predictions:', error)
    return []
  }

  return data || []
}

async function getMaintenanceLogs(equipmentId: string): Promise<MaintenanceLog[]> {
  const { data, error } = await supabase
    .from('maintenance_logs')
    .select('*')
    .eq('equipment_id', equipmentId)
    .order('performed_at', { ascending: false })
    .limit(10)

  if (error) {
    console.error('Error fetching maintenance logs:', error)
    return []
  }

  return data || []
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EquipmentDetailPage({ params }: PageProps) {
  // CORRECTION : await sur params
  const { id } = await params
  const equipment = await getEquipment(id)

  if (!equipment) {
    notFound()
  }

  // Utiliser Promise.allSettled pour éviter que les erreurs d'une requête bloquent les autres
  const [sensorDataResult, predictionsResult, maintenanceLogsResult] = await Promise.allSettled([
    getSensorData(id),
    getPredictions(id),
    getMaintenanceLogs(id)
  ])

  const sensorData = sensorDataResult.status === 'fulfilled' ? sensorDataResult.value : []
  const predictions = predictionsResult.status === 'fulfilled' ? predictionsResult.value : []
  const maintenanceLogs = maintenanceLogsResult.status === 'fulfilled' ? maintenanceLogsResult.value : []

  return (
    <ProtectedRoute>
      <EquipmentDetails
        equipment={equipment}
        sensorData={sensorData}
        predictions={predictions}
        maintenanceLogs={maintenanceLogs}
      />
    </ProtectedRoute>
  )
}

// Génération des métadonnées pour le SEO
export async function generateMetadata({ params }: PageProps) {
  // CORRECTION : await sur params
  const { id } = await params
  const equipment = await getEquipment(id)

  return {
    title: equipment ? `${equipment.name} - PredictFlow` : 'Équipement non trouvé',
    description: equipment ? `Détails de l'équipement ${equipment.name} - ${equipment.type} situé à ${equipment.location}` : 'Équipement non trouvé'
  }
}