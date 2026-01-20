// lib/predictionService.ts
import { supabase } from './supabase'
import { NotificationService } from './notificationService'

export interface PredictionResult {
  id?: string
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
        const { data: savedRecord, error } = await supabase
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
          .select()
          .single()

        if (error) {
          console.error('❌ Erreur sauvegarde prédiction:', error)
          throw new Error(`Erreur base de données: ${error.message}`)
        }

        console.log(`✅ Prédiction sauvegardée pour ${result.equipment?.name || equipmentId}`)
        return {
          ...result.prediction,
          id: savedRecord.id
        }
      }

      throw new Error(result.error || 'Erreur inconnue du serveur')

    } catch (error) {
      console.error('❌ Erreur service de prédiction:', error)
      throw error
    }
  }

  // NOUVELLE MÉTHODE : Génération avec notification
  static async generatePredictionWithNotification(
    equipmentId: string,
    sensorData: any,
    userId: string
  ): Promise<PredictionResult> {
    try {
      console.log(`🎯 Génération prédiction avec notification pour équipement: ${equipmentId}`)

      // Générer la prédiction
      const prediction = await this.generatePrediction(equipmentId, sensorData)

      // Récupérer les infos de l'équipement
      const { data: equipment } = await supabase
        .from('equipment')
        .select('*')
        .eq('id', equipmentId)
        .single()

      if (equipment && prediction.failureProbability > 0.3) {
        // Créer une notification pour les prédictions significatives
        try {
          // Mapper les propriétés camelCase vers snake_case pour le service de notification
          const predictionForNotification = {
            id: prediction.id,
            failure_probability: prediction.failureProbability,
            predicted_failure_time: prediction.predictedTime,
            confidence: prediction.confidence,
            alert_level: prediction.alertLevel,
            equipment_id: equipmentId
          }

          await NotificationService.createPredictionNotification(
            userId,
            equipment,
            predictionForNotification
          )
          console.log(`🔔 Notification créée pour prédiction sur ${equipment.name}`)
        } catch (notificationError) {
          console.error('❌ Erreur création notification:', notificationError)
          // Ne pas bloquer le processus si la notification échoue
        }
      }

      return prediction
    } catch (error) {
      console.error('❌ Erreur prédiction avec notification:', error)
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