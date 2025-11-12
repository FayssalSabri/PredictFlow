import { supabase } from './supabase'

export interface PredictionResult {
  failureProbability: number
  predictedTime: Date
  confidence: number
  alertLevel: 'low' | 'medium' | 'high'
  factors: {
    anomalyScore: number
    temporalPattern: number
    equipmentHistory: number
  }
  recommendations: string[]
}

export class PredictionService {
  private static apiUrl = '/api/predict'

  static async generatePrediction(equipmentId: string, sensorData: any): Promise<PredictionResult> {
    try {
      console.log(`🎯 Génération prédiction pour équipement: ${equipmentId}`)

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          equipmentId,
          sensorData: [
            sensorData.temperature,
            sensorData.vibration, 
            sensorData.pressure,
            sensorData.rotation_speed,
            sensorData.voltage
          ]
        }),
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
      }
      
      const result = await response.json()
      
      if (result.success) {
        // Sauvegarder la prédiction dans Supabase
        const { error } = await supabase
          .from('predictions')
          .insert([
            {
              equipment_id: equipmentId,
              failure_probability: result.prediction.failureProbability,
              predicted_failure_time: result.prediction.predictedTime,
              confidence: result.prediction.confidence,
              alert_level: result.prediction.alertLevel,
              is_active: true,
              metadata: {
                factors: result.prediction.factors,
                recommendations: result.prediction.recommendations,
                model_version: result.model.version
              }
            }
          ])
        
        if (error) {
          console.error('❌ Erreur sauvegarde prédiction:', error)
          throw new Error(`Erreur base de données: ${error.message}`)
        }

        console.log(`✅ Prédiction sauvegardée pour ${result.equipment.name}`)
        return result.prediction
      }
      
      throw new Error(result.error || 'Erreur inconnue du serveur')
      
    } catch (error) {
      console.error('❌ Erreur service de prédiction:', error)
      throw error
    }
  }
  
  static async getModelStatus() {
    try {
      const response = await fetch(this.apiUrl)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Erreur récupération statut modèle:', error)
      throw error
    }
  }

  static async getActivePredictions(equipmentId?: string) {
    let query = supabase
      .from('predictions')
      .select('*, equipment(name, type, location)')
      .eq('is_active', true)
      .order('predicted_failure_time', { ascending: true })

    if (equipmentId) {
      query = query.eq('equipment_id', equipmentId)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`Erreur récupération prédictions: ${error.message}`)
    }

    return data || []
  }

  static async resolvePrediction(predictionId: string, resolution: 'fixed' | 'false_positive' | 'maintenance_done') {
    const { error } = await supabase
      .from('predictions')
      .update({ 
        is_active: false,
        resolved_at: new Date().toISOString(),
        resolution_type: resolution
      })
      .eq('id', predictionId)

    if (error) {
      throw new Error(`Erreur résolution prédiction: ${error.message}`)
    }
  }
}