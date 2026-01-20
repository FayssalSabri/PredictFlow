'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../contexts/AuthContext'
import { Activity, Shield } from 'lucide-react'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      setTimeout(() => {
        router.push('/auth')
      }, 0)
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50/50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Background Decorative Patterns */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-secondary-900 rounded-full animate-pulse-slow"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-secondary-900 rounded-full opacity-50 animate-pulse-slow delay-75"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-20 h-20 rounded-3xl bg-white border border-secondary-200 shadow-2xl flex items-center justify-center mb-8 animate-in zoom-in-50 duration-500">
            <div className="relative">
              <Shield className="w-8 h-8 text-primary-600 animate-pulse" />
              <div className="absolute inset-0 bg-primary-600/20 blur-xl animate-pulse"></div>
            </div>
          </div>

          <div className="space-y-4 text-center">
            <div className="flex items-center gap-3 justify-center">
              <div className="h-1.5 w-1.5 rounded-full bg-primary-500 animate-bounce"></div>
              <div className="h-1.5 w-1.5 rounded-full bg-primary-500 animate-bounce delay-100"></div>
              <div className="h-1.5 w-1.5 rounded-full bg-primary-500 animate-bounce delay-200"></div>
            </div>
            <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-[0.3em] font-display">Initialisation du Protocole</p>
          </div>
        </div>

        {/* Technical Info Watermark */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-4 opacity-20 group">
          <Activity className="w-4 h-4 text-secondary-900" />
          <span className="text-[9px] font-mono font-bold text-secondary-900 tracking-tighter">PREDICTFLOW_NEURAL_SESS_v4.2</span>
        </div>
      </div>
    )
  }

  return user ? <>{children}</> : null
}