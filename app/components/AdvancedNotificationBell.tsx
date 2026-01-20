'use client'
import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Notification, NotificationService } from '@/lib/notificationService'
import {
  Bell,
  AlertTriangle,
  Info,
  Zap,
  Activity,
  X,
  CheckCircle2,
  Trash2,
  Inbox,
  Clock,
  ShieldAlert
} from 'lucide-react'

export default function AdvancedNotificationBell() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user) return

    loadNotifications()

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
          const newNotification = payload.new as Notification
          setNotifications(prev => [newNotification, ...prev])
          setUnreadCount(prev => prev + 1)
          showToast(newNotification)
        }
      )
      .subscribe()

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
    const toast = document.createElement('div')
    const config = getNotificationClasses(notification)

    toast.className = `fixed top-6 right-6 p-4 rounded-2xl shadow-2xl border border-white/20 glass-panel max-w-sm z-[100] animate-step-up origin-top-right overflow-hidden`
    toast.innerHTML = `
      <div class="flex items-start gap-4">
        <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl shrink-0">
          ${getNotificationIconHtml(notification.type)}
        </div>
        <div class="flex-1">
          <h4 class="font-bold text-sm text-secondary-900 leading-tight">${notification.title}</h4>
          <p class="text-xs text-secondary-500 mt-1 leading-relaxed">${notification.message}</p>
          <p class="text-[9px] font-bold text-secondary-400 uppercase tracking-widest mt-2">${new Date(notification.created_at).toLocaleTimeString('fr-FR')}</p>
        </div>
        <button onclick="this.parentElement.parentElement.remove()" class="text-secondary-400 hover:text-secondary-600 transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="absolute bottom-0 left-0 h-1 bg-primary-600 animate-progress"></div>
    `
    document.body.appendChild(toast)

    setTimeout(() => {
      if (toast.parentElement) {
        toast.classList.add('animate-fade-out')
        setTimeout(() => toast.remove(), 300)
      }
    }, 5000)
  }

  const getNotificationIconHtml = (type: string) => {
    switch (type) {
      case 'alert': return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" class="text-danger" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>'
      case 'warning': return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" class="text-warning" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
      case 'prediction': return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" class="text-primary-600" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>'
      default: return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" class="text-secondary-400" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>'
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      await NotificationService.markAsRead(notificationId)
      setNotifications(prev => prev.map(notif => notif.id === notificationId ? { ...notif, read: true } : notif))
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (error) {
      console.error('❌ Erreur:', error)
    }
  }

  const markAllAsRead = async () => {
    if (!user) return
    try {
      await NotificationService.markAllAsRead(user.id)
      setNotifications(prev => prev.map(notif => ({ ...notif, read: true })))
      setUnreadCount(0)
    } catch (error) {
      console.error('❌ Erreur:', error)
    }
  }

  const deleteNotification = async (notificationId: string) => {
    try {
      await NotificationService.deleteNotification(notificationId)
      setNotifications(prev => prev.filter(notif => notif.id !== notificationId))
      const notification = notifications.find(n => n.id === notificationId)
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
    } catch (error) {
      console.error('❌ Erreur:', error)
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'alert': return <ShieldAlert className="w-5 h-5 text-danger" />
      case 'warning': return <AlertTriangle className="w-5 h-5 text-warning" />
      case 'prediction': return <Zap className="w-5 h-5 text-primary-600" />
      case 'info': return <Info className="w-5 h-5 text-secondary-400" />
      default: return <Activity className="w-5 h-5 text-secondary-400" />
    }
  }

  const getNotificationClasses = (notification: Notification) => {
    switch (notification.priority) {
      case 4: return { background: "bg-red-50/50 hover:bg-red-50", border: "border-danger/30 shadow-danger/5", text: "text-danger", dot: "bg-danger shadow-danger" }
      case 3: return { background: "bg-orange-50/50 hover:bg-orange-50", border: "border-warning/30 shadow-warning/5", text: "text-warning", dot: "bg-warning" }
      default: return { background: "bg-primary-50/30 hover:bg-primary-50/50", border: "border-primary-100/50 shadow-primary-500/5", text: "text-primary-600", dot: "bg-primary-500" }
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMins / 60)

    if (diffMins < 1) return "À l'instant"
    if (diffMins < 60) return `Il y a ${diffMins}m`
    if (diffHours < 24) return `Il y a ${diffHours}h`
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2.5 rounded-xl transition-all duration-300 active:scale-90 flex items-center justify-center ${isOpen ? 'bg-secondary-900 text-white shadow-xl shadow-secondary-900/10' : 'bg-white/30 backdrop-blur-sm text-secondary-600 hover:bg-white hover:text-primary-600 border border-secondary-200/50'
          }`}
      >
        <Bell className={`w-5 h-5 transition-transform duration-500 ${unreadCount > 0 ? 'animate-ring' : ''}`} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-danger text-white text-[9px] font-black rounded-full h-4.5 w-4.5 flex items-center justify-center shadow-lg border-2 border-white ring-1 ring-danger/20">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-4 w-[420px] glass-panel rounded-[2rem] shadow-2xl animate-step-up origin-top-right overflow-hidden z-[60] border border-white/40 ring-1 ring-black/5">
          {/* Header */}
          <div className="px-6 py-5 border-b border-light-divider/30 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-display font-bold text-secondary-900">Notifications</h3>
              <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest mt-0.5">
                {unreadCount} message{unreadCount !== 1 ? 's' : ''} non lu{unreadCount !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-[9px] font-bold text-primary-600 hover:text-primary-800 uppercase tracking-widest flex items-center gap-1.5 transition-colors border border-primary-100 px-3 py-1.5 rounded-full hover:bg-primary-50"
                >
                  <CheckCircle2 className="w-3 h-3" /> Tout lire
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-secondary-50 flex items-center justify-center text-secondary-400 hover:text-secondary-900 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* List Container */}
          <div className="overflow-y-auto max-h-[450px] scrollbar-hide py-2">
            {loading ? (
              <div className="p-12 text-center">
                <div className="w-10 h-10 border-3 border-primary-100 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest">Récupération des flux...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-16 text-center space-y-4">
                <div className="w-16 h-16 bg-secondary-50 rounded-2xl flex items-center justify-center mx-auto border border-secondary-100/50">
                  <Inbox className="w-8 h-8 text-secondary-300" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-secondary-900 leading-none">Canal Silencieux</h4>
                  <p className="text-xs text-secondary-400 mt-2 font-medium">Toutes les opérations système sont nominales.</p>
                </div>
              </div>
            ) : (
              <div className="px-3 space-y-2">
                {notifications.map((notification) => {
                  const config = getNotificationClasses(notification)
                  return (
                    <div
                      key={notification.id}
                      className={`group relative p-4 rounded-[1.5rem] border transition-all duration-300 ${notification.read
                          ? 'bg-transparent border-transparent opacity-60 grayscale-[0.5]'
                          : `${config.background} ${config.border} shadow-lg active:scale-[0.98]`
                        }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0 transition-transform group-hover:scale-105 ${config.text}`}>
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-1">
                            <h4 className={`text-sm font-bold transition-colors leading-tight ${notification.read ? 'text-secondary-600' : 'text-secondary-900'}`}>
                              {notification.title}
                            </h4>
                            {!notification.read && (
                              <span className={`w-2 h-2 rounded-full ${config.dot} mt-1.5 shrink-0 ml-4 animate-pulse`}></span>
                            )}
                          </div>
                          <p className="text-xs text-secondary-500 font-medium leading-relaxed line-clamp-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center justify-between mt-4">
                            <div className="flex items-center gap-4 text-[9px] font-bold text-secondary-400 uppercase tracking-widest">
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatTime(notification.created_at)}</span>
                              {!notification.read && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); markAsRead(notification.id); }}
                                  className="text-primary-600 hover:text-primary-800 hover:underline"
                                >
                                  Marquer Lu
                                </button>
                              )}
                            </div>
                            <button
                              onClick={(e) => { e.stopPropagation(); deleteNotification(notification.id); }}
                              className="p-1.5 bg-white rounded-lg text-secondary-300 hover:text-danger hover:border-danger/20 border border-transparent transition-all opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-light-divider/30 bg-secondary-50/50">
            <button
              onClick={loadNotifications}
              className="w-full flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-secondary-400 hover:text-primary-600 transition-colors py-2"
            >
              <Activity className="w-4 h-4" />
              Rafraîchir les flux temps réel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}