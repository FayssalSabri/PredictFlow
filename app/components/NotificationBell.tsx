'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './SupabaseProvider'

interface Notification {
  id: string
  type: 'alert' | 'prediction' | 'maintenance' | 'system'
  title: string
  message: string
  timestamp: string
  read: boolean
  metadata?: any
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (!user) return

    loadNotifications()

    // Abonnement aux nouvelles prédictions
    const predictionSubscription = supabase
      .channel('new_predictions')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'predictions' },
        (payload) => {
          const newPrediction = payload.new
          addNotification({
            type: 'prediction',
            title: '🔮 Nouvelle Prédiction LSTM',
            message: `Défaillance prédite avec ${Math.round(newPrediction.failure_probability * 100)}% de probabilité`,
            metadata: { predictionId: newPrediction.id }
          })
        }
      )
      .subscribe()

    // Abonnement aux alertes critiques
    const alertSubscription = supabase
      .channel('critical_alerts')
      .on('postgres_changes', 
        { event: 'UPDATE', schema: 'public', table: 'equipment' },
        (payload) => {
          if (payload.new.status === 'critical' && payload.old.status !== 'critical') {
            addNotification({
              type: 'alert',
              title: '🚨 Équipement Critique',
              message: `${payload.new.name} est passé en statut critique`,
              metadata: { equipmentId: payload.new.id }
            })
          }
        }
      )
      .subscribe()

    return () => {
      predictionSubscription.unsubscribe()
      alertSubscription.unsubscribe()
    }
  }, [user])

  const loadNotifications = async () => {
    // Pour l'instant, simulation - dans un vrai projet, vous auriez une table notifications
    const mockNotifications: Notification[] = [
      {
        id: '1',
        type: 'system',
        title: '✅ Système Prêt',
        message: 'PredictFlow est opérationnel avec le modèle LSTM',
        timestamp: new Date().toISOString(),
        read: false
      }
    ]
    setNotifications(mockNotifications)
    setUnreadCount(1)
  }

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      read: false
    }
    
    setNotifications(prev => [newNotification, ...prev])
    setUnreadCount(prev => prev + 1)
    
    // Notification navigateur
    if (Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/icon.png'
      })
    }
  }

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })))
    setUnreadCount(0)
  }

  const requestNotificationPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission()
    }
  }

  return (
    <div className="relative">
      {/* Bouton Cloche */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
            d="M15 17h5l-5 5v-5zM10.24 8.56a5.97 5.97 0 01-4.66-6.24M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Panneau des Notifications */}
      {isOpen && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Tout marquer comme lu
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                Aucune notification
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                    !notification.read ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium text-sm text-gray-900">
                      {notification.title}
                    </span>
                    {!notification.read && (
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    {notification.message}
                  </p>
                  <div className="text-xs text-gray-400">
                    {new Date(notification.timestamp).toLocaleTimeString('fr-FR')}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-3 border-t border-gray-200 bg-gray-50">
            <button
              onClick={requestNotificationPermission}
              className="w-full text-xs text-blue-600 hover:text-blue-800 text-center"
            >
              Activer les notifications navigateur
            </button>
          </div>
        </div>
      )}
    </div>
  )
}