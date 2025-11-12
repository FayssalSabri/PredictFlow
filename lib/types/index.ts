export interface Equipment {
  id: string
  name: string
  type: string
  location: string
  status: 'operational' | 'maintenance' | 'critical'
  last_maintenance: string | null
  installation_date: string
  created_at: string
  updated_at: string
}

export interface SensorData {
  id: string
  equipment_id: string
  timestamp: string
  temperature: number
  vibration: number
  pressure: number
  rotation_speed: number
  voltage: number
  created_at: string
}

export interface Prediction {
  id: string
  equipment_id: string
  prediction_timestamp: string
  failure_probability: number
  predicted_failure_time: string
  confidence: number
  alert_level: 'low' | 'medium' | 'high'
  is_active: boolean
  created_at: string
  equipment?: {
    name: string
    location: string
  }
}

export interface MaintenanceLog {
  id: string
  equipment_id: string
  maintenance_type: string
  description: string | null
  technician: string | null
  cost: number | null
  duration_minutes: number | null
  performed_at: string
  next_scheduled_maintenance: string | null
  created_at: string
}