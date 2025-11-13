// lib/notificationService.ts
import { supabase } from '@/lib/supabase'

export interface Notification {
  id: string
  user_id: string
  type: 'alert' | 'warning' | 'info' | 'prediction'
  title: string
  message: string
  equipment_id?: string
  prediction_id?: string
  read: boolean
  priority: number
  metadata: any
  created_at: string
  expires_at?: string
}

export class NotificationService {
  // Créer une nouvelle notification
  static async createNotification(notification: Omit<Notification, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('notifications')
      .insert([notification])
      .select()
      .single()

    if (error) {
      console.error('❌ Erreur création notification:', error)
      throw error
    }

    return data
  }

  // Récupérer les notifications d'un utilisateur
  static async getUserNotifications(userId: string, limit: number = 50) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('❌ Erreur récupération notifications:', error)
      return []
    }

    return data as Notification[]
  }

  // Marquer une notification comme lue
  static async markAsRead(notificationId: string) {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId)

    if (error) {
      console.error('❌ Erreur marquer notification comme lue:', error)
      throw error
    }
  }

  // Marquer toutes les notifications comme lues
  static async markAllAsRead(userId: string) {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
      .eq('read', false)

    if (error) {
      console.error('❌ Erreur marquer toutes notifications comme lues:', error)
      throw error
    }
  }

  // Supprimer une notification
  static async deleteNotification(notificationId: string) {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId)

    if (error) {
      console.error('❌ Erreur suppression notification:', error)
      throw error
    }
  }

  // Supprimer toutes les notifications lues
  static async deleteAllRead(userId: string) {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('user_id', userId)
      .eq('read', true)

    if (error) {
      console.error('❌ Erreur suppression notifications lues:', error)
      throw error
    }
  }

  // Compter les notifications non lues
  static async getUnreadCount(userId: string) {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('read', false)

    if (error) {
      console.error('❌ Erreur comptage notifications non lues:', error)
      return 0
    }

    return count || 0
  }

  // Générer une notification pour une prédiction critique
  static async createPredictionNotification(
    userId: string, 
    prediction: any, 
    equipment: any
  ) {
    const priority = prediction.alert_level === 'high' ? 4 : 
                    prediction.alert_level === 'medium' ? 3 : 2

    const notification = {
      user_id: userId,
      type: 'prediction' as const,
      title: `🔮 Prédiction de défaillance - ${equipment.name}`,
      message: `Défaillance prédite dans ${this.getTimeUntilFailure(prediction.predicted_failure_time)}. Probabilité: ${(prediction.failure_probability * 100).toFixed(1)}%`,
      equipment_id: equipment.id,
      prediction_id: prediction.id,
      priority,
      metadata: {
        failure_probability: prediction.failure_probability,
        predicted_failure_time: prediction.predicted_failure_time,
        confidence: prediction.confidence
      }
    }

    return await this.createNotification(notification)
  }

  // Générer une notification pour des données de capteur anormales
  static async createSensorAlertNotification(
    userId: string,
    equipment: any,
    sensorData: any,
    metric: string,
    value: number,
    threshold: number
  ) {
    const notification = {
      user_id: userId,
      type: 'alert' as const,
      title: `🚨 Alerte ${metric} - ${equipment.name}`,
      message: `${metric} anormal: ${value} (seuil: ${threshold})`,
      equipment_id: equipment.id,
      priority: 4,
      metadata: {
        metric,
        value,
        threshold,
        sensor_data: sensorData
      }
    }

    return await this.createNotification(notification)
  }

  private static getTimeUntilFailure(predictedTime: string): string {
    const now = new Date()
    const failureTime = new Date(predictedTime)
    const diffMs = failureTime.getTime() - now.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)

    if (diffDays > 0) {
      return `${diffDays} jour${diffDays > 1 ? 's' : ''}`
    } else if (diffHours > 0) {
      return `${diffHours} heure${diffHours > 1 ? 's' : ''}`
    } else {
      return 'moins d\'une heure'
    }
  }
}