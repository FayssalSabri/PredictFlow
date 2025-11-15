// lib/notificationService.ts
import { supabase } from './supabase'

export class NotificationService {
  static async createSensorAlertNotification(
    userId: string,
    equipment: any,
    sensorData: any,
    metric: string,
    priority: number,      // Priorité numérique (3 = warning, 5 = critical)
    value: number          // Valeur de la métrique
  ) {
    try {
      const level = priority >= 5 ? 'critical' : 'warning'
      const message = `Alerte ${level} sur ${equipment.name}: ${metric} = ${value}`

      const { data, error } = await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          equipment_id: equipment.id,
          type: 'alert',
          message: message,
          priority: priority,
          read: false,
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
      console.error('❌ Erreur création notification alerte:', error)
      throw error
    }
  }

  // Autres méthodes du service de notification...
  static async getUserNotifications(userId: string, limit: number = 20) {
    try {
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

  static async markAsRead(notificationId: string) {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId)
        .select()

      if (error) throw error

      return data

    } catch (error) {
      console.error('❌ Erreur marquage notification comme lue:', error)
      throw error
    }
  }

  static async getUnreadCount(userId: string) {
    try {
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
}