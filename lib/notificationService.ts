// lib/notificationService.ts - Version complète corrigée
import { supabase } from './supabase'

export interface Notification {
  id: string
  user_id: string
  type: 'alert' | 'prediction' | 'maintenance' | 'info'
  title: string
  message: string
  equipment_id?: string
  prediction_id?: string
  maintenance_id?: string
  priority: number
  read: boolean
  metadata?: any
  created_at: string
  resolved_at?: string
}

export class NotificationService {
  // Méthode générique pour créer une notification
  private static async createNotification(notification: Omit<Notification, 'id' | 'created_at'>) {
    try {
      // Nettoyer les champs UUID pour éviter l'erreur 22P02 (invalid input syntax for type uuid: "")
      const sanitized = { ...notification }
      if (sanitized.prediction_id === '') delete sanitized.prediction_id
      if (sanitized.equipment_id === '') delete sanitized.equipment_id
      if (sanitized.maintenance_id === '') delete sanitized.maintenance_id

      const { data, error } = await supabase
        .from('notifications')
        .insert({
          ...sanitized,
          read: false, // Toujours initialiser à false
          created_at: new Date().toISOString()
        })
        .select()
        .single()

      if (error) {
        console.error('❌ Erreur création notification:', error)
        throw error
      }

      return data

    } catch (error) {
      console.error('❌ Erreur création notification:', error instanceof Error ? error.message : JSON.stringify(error))
      throw error
    }
  }

  // Créer une notification d'alerte de capteur
  static async createSensorAlertNotification(
    userId: string,
    equipment: any,
    sensorData: any,
    metric: string,
    priority: number,
    value: number
  ) {
    try {
      const level = priority >= 5 ? 'critical' : 'warning'
      const message = `Alerte ${level} sur ${equipment.name}: ${metric} = ${value}`

      const notification: Omit<Notification, 'id' | 'created_at'> = {
        user_id: userId,
        equipment_id: equipment.id,
        type: 'alert',
        title: `Alerte ${level} - ${equipment.name}`,
        message: message,
        priority: priority,
        read: false,
        metadata: {
          metric: metric,
          value: value,
          equipment_name: equipment.name,
          sensor_data: sensorData
        }
      }

      return await this.createNotification(notification)

    } catch (error) {
      console.error('❌ Erreur création notification alerte:', error)
      throw error
    }
  }

  // Créer une notification de prédiction de défaillance
  static async createPredictionNotification(
    userId: string,
    equipment: any,
    prediction: any
  ) {
    try {
      const failureProbability = (prediction.failure_probability * 100).toFixed(1)
      const message = `Prédiction de défaillance sur ${equipment.name}: ${failureProbability}% de probabilité`

      const notification: Omit<Notification, 'id' | 'created_at'> = {
        user_id: userId,
        type: 'prediction',
        title: `Prédiction - ${equipment.name}`,
        message: message,
        equipment_id: equipment.id,
        prediction_id: prediction.id,
        priority: prediction.alert_level === 'high' ? 5 :
          prediction.alert_level === 'medium' ? 4 : 3,
        read: false,
        metadata: {
          failure_probability: prediction.failure_probability,
          predicted_failure_time: prediction.predicted_failure_time,
          confidence: prediction.confidence,
          alert_level: prediction.alert_level,
          equipment_name: equipment.name
        }
      }

      return await this.createNotification(notification)

    } catch (error) {
      console.error('❌ Erreur création notification prédiction:', error)
      throw error
    }
  }

  // Créer une notification de maintenance
  static async createMaintenanceNotification(
    userId: string,
    equipment: any,
    maintenance: any,
    type: 'scheduled' | 'completed' | 'overdue'
  ) {
    try {
      let title = ''
      let message = ''
      let priority = 3

      switch (type) {
        case 'scheduled':
          title = `Maintenance planifiée - ${equipment.name}`
          message = `Maintenance préventive planifiée pour ${equipment.name}`
          priority = 3
          break
        case 'completed':
          title = `Maintenance effectuée - ${equipment.name}`
          message = `Maintenance terminée sur ${equipment.name}`
          priority = 2
          break
        case 'overdue':
          title = `Maintenance en retard - ${equipment.name}`
          message = `Maintenance en retard sur ${equipment.name}`
          priority = 4
          break
      }

      const notification: Omit<Notification, 'id' | 'created_at'> = {
        user_id: userId,
        type: 'maintenance',
        title: title,
        message: message,
        equipment_id: equipment.id,
        maintenance_id: maintenance.id,
        priority: priority,
        read: false,
        metadata: {
          maintenance_type: type,
          equipment_name: equipment.name,
          maintenance_details: maintenance
        }
      }

      return await this.createNotification(notification)

    } catch (error) {
      console.error('❌ Erreur création notification maintenance:', error)
      throw error
    }
  }

  // Créer une notification d'information générale
  static async createInfoNotification(
    userId: string,
    title: string,
    message: string,
    priority: number = 2,
    metadata?: any
  ) {
    try {
      const notification: Omit<Notification, 'id' | 'created_at'> = {
        user_id: userId,
        type: 'info',
        title: title,
        message: message,
        priority: priority,
        read: false,
        metadata: metadata
      }

      return await this.createNotification(notification)

    } catch (error) {
      console.error('❌ Erreur création notification info:', error)
      throw error
    }
  }

  // Récupérer les notifications d'un utilisateur
  static async getUserNotifications(userId: string, limit: number = 20) {
    try {
      // Ne pas essayer de contacter Supabase pour l'utilisateur de dev
      if (userId === '00000000-0000-0000-0000-000000000000') {
        return []
      }

      const { data, error } = await supabase
        .from('notifications')
        .select(`
          *,
          equipment (
            name,
            type,
            location
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error

      return data || []

    } catch (error) {
      console.error('❌ Erreur récupération notifications:', error)
      return []
    }
  }

  // Marquer une notification comme lue
  static async markAsRead(notificationId: string) {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .update({
          read: true,
          resolved_at: new Date().toISOString()
        })
        .eq('id', notificationId)
        .select()

      if (error) throw error

      return data

    } catch (error) {
      console.error('❌ Erreur marquage notification comme lue:', error)
      throw error
    }
  }

  // Marquer toutes les notifications comme lues
  static async markAllAsRead(userId: string) {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userId)
        .eq('read', false)
        .select()

      if (error) throw error

      return data

    } catch (error) {
      console.error('❌ Erreur marquage toutes notifications comme lues:', error)
      throw error
    }
  }

  // Compter les notifications non lues
  static async getUnreadCount(userId: string) {
    try {
      if (userId === '00000000-0000-0000-0000-000000000000') {
        return 0
      }

      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('read', false)

      if (error) throw error

      return count || 0

    } catch (error) {
      console.error('❌ Erreur comptage notifications non lues:', error)
      return 0
    }
  }

  // Supprimer une notification
  static async deleteNotification(notificationId: string) {
    try {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId)

      if (error) throw error

      return true

    } catch (error) {
      console.error('❌ Erreur suppression notification:', error)
      throw error
    }
  }

  // Récupérer les notifications par équipement
  static async getEquipmentNotifications(equipmentId: string, limit: number = 10) {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('equipment_id', equipmentId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error

      return data || []

    } catch (error) {
      console.error('❌ Erreur récupération notifications équipement:', error)
      return []
    }
  }

  // Récupérer les notifications critiques
  static async getCriticalNotifications(userId: string, limit: number = 10) {
    try {
      if (userId === '00000000-0000-0000-0000-000000000000') {
        return []
      }

      const { data, error } = await supabase
        .from('notifications')
        .select(`
          *,
          equipment (
            name,
            type,
            location
          )
        `)
        .eq('user_id', userId)
        .gte('priority', 4) // Priorité 4 et 5 (warning et critical)
        .eq('read', false)
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error

      return data || []

    } catch (error) {
      console.error('❌ Erreur récupération notifications critiques:', error)
      return []
    }
  }
}