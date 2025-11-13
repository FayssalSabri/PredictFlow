// components/AdvancedNotificationBell.tsx
'use client'
import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Notification, NotificationService } from '@/lib/notificationService'

export default function AdvancedNotificationBell() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user) return

    // Charger les notifications initiales
    loadNotifications()

    // S'abonner aux nouvelles notifications
    const subscription = supabase
      .channel('notifications_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('🔔 Nouvelle notification:', payload.new)
          const newNotification = payload.new as Notification
          setNotifications(prev => [newNotification, ...prev])
          setUnreadCount(prev => prev + 1)
          
          // Afficher une notification toast
          showToast(newNotification)
        }
      )
      .subscribe()

    // Fermer le dropdown en cliquant à l'extérieur
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      subscription.unsubscribe()
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [user])

  const loadNotifications = async () => {
    if (!user) return
    setLoading(true)
    try {
      const userNotifications = await NotificationService.getUserNotifications(user.id, 20)
      setNotifications(userNotifications)
      
      const count = await NotificationService.getUnreadCount(user.id)
      setUnreadCount(count)
    } catch (error) {
      console.error('❌ Erreur chargement notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const showToast = (notification: Notification) => {
    // Créer un élément toast temporaire
    const toast = document.createElement('div')
    toast.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg border-l-4 max-w-sm z-50 transform transition-transform duration-300 ${
      getNotificationClasses(notification).background
    }`
    toast.innerHTML = `
      <div class="flex items-start">
        <span class="text-lg mr-3">${getNotificationIcon(notification.type)}</span>
        <div class="flex-1">
          <h4 class="font-semibold text-gray-900">${notification.title}</h4>
          <p class="text-sm text-gray-600 mt-1">${notification.message}</p>
          <p class="text-xs text-gray-500 mt-2">${new Date(notification.created_at).toLocaleTimeString('fr-FR')}</p>
        </div>
        <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-gray-400 hover:text-gray-600">
          ×
        </button>
      </div>
    `
    document.body.appendChild(toast)

    // Supprimer automatiquement après 5 secondes
    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove()
      }
    }, 5000)
  }

  const markAsRead = async (notificationId: string) => {
    try {
      await NotificationService.markAsRead(notificationId)
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId ? { ...notif, read: true } : notif
        )
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (error) {
      console.error('❌ Erreur marquer comme lu:', error)
    }
  }

  const markAllAsRead = async () => {
    if (!user) return
    try {
      await NotificationService.markAllAsRead(user.id)
      setNotifications(prev => prev.map(notif => ({ ...notif, read: true })))
      setUnreadCount(0)
    } catch (error) {
      console.error('❌ Erreur tout marquer comme lu:', error)
    }
  }

  const deleteNotification = async (notificationId: string) => {
    try {
      await NotificationService.deleteNotification(notificationId)
      setNotifications(prev => prev.filter(notif => notif.id !== notificationId))
      // Mettre à jour le compteur si la notification n'était pas lue
      const notification = notifications.find(n => n.id === notificationId)
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
    } catch (error) {
      console.error('❌ Erreur suppression notification:', error)
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'alert': return '🚨'
      case 'warning': return '⚠️'
      case 'prediction': return '🔮'
      case 'info': return 'ℹ️'
      default: return '📢'
    }
  }

  const getNotificationClasses = (notification: Notification) => {
    const baseClasses = "p-4 rounded-lg border-l-4"
    
    switch (notification.priority) {
      case 4: // Critique
        return {
          background: "bg-red-50 border-red-500",
          text: "text-red-800",
          dot: "bg-red-500"
        }
      case 3: // Élevé
        return {
          background: "bg-orange-50 border-orange-500",
          text: "text-orange-800",
          dot: "bg-orange-500"
        }
      case 2: // Moyen
        return {
          background: "bg-yellow-50 border-yellow-500",
          text: "text-yellow-800",
          dot: "bg-yellow-500"
        }
      default: // Bas
        return {
          background: "bg-blue-50 border-blue-500",
          text: "text-blue-800",
          dot: "bg-blue-500"
        }
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 1) return "À l'instant"
    if (diffMins < 60) return `Il y a ${diffMins} min`
    if (diffHours < 24) return `Il y a ${diffHours} h`
    if (diffDays < 7) return `Il y a ${diffDays} j`
    return date.toLocaleDateString('fr-FR')
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bouton de notification */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors"
        title="Notifications"
      >
        <span className="text-xl">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown des notifications */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-hidden">
          {/* En-tête */}
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              <div className="flex items-center space-x-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Tout marquer comme lu
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {unreadCount} non lue{unreadCount !== 1 ? 's' : ''}
            </p>
          </div>

          {/* Liste des notifications */}
          <div className="overflow-y-auto max-h-80">
            {loading ? (
              <div className="p-4 text-center text-gray-500">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-sm">Chargement...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <div className="text-4xl mb-2">📭</div>
                <p>Aucune notification</p>
                <p className="text-sm mt-1">Les nouvelles alertes apparaîtront ici</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notification) => {
                  const classes = getNotificationClasses(notification)
                  return (
                    <div
                      key={notification.id}
                      className={`${classes.background} transition-colors hover:bg-opacity-70 ${
                        notification.read ? 'opacity-60' : ''
                      }`}
                    >
                      <div className="p-4">
                        <div className="flex items-start space-x-3">
                          <span className="text-lg flex-shrink-0">
                            {getNotificationIcon(notification.type)}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <h4 className={`font-medium text-sm ${classes.text} truncate`}>
                                {notification.title}
                              </h4>
                              {!notification.read && (
                                <div className={`w-2 h-2 rounded-full ${classes.dot} flex-shrink-0 mt-1 ml-2`} />
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              {notification.message}
                            </p>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs text-gray-500">
                                {formatTime(notification.created_at)}
                              </span>
                              <div className="flex items-center space-x-2">
                                {!notification.read && (
                                  <button
                                    onClick={() => markAsRead(notification.id)}
                                    className="text-xs text-blue-600 hover:text-blue-800"
                                  >
                                    Marquer lu
                                  </button>
                                )}
                                <button
                                  onClick={() => deleteNotification(notification.id)}
                                  className="text-xs text-gray-400 hover:text-red-600"
                                >
                                  ×
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Pied de page */}
          <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
            <div className="flex justify-between items-center text-xs text-gray-500">
              <span>Total: {notifications.length} notification(s)</span>
              <button
                onClick={loadNotifications}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Actualiser
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}