// contexts/AuthContext.tsx
'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { User, Session } from '@supabase/supabase-js'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>({
    id: '00000000-0000-0000-0000-000000000000',
    email: 'dev@predictflow.ai',
    user_metadata: { full_name: 'Dev User' },
    app_metadata: {},
    aud: 'authenticated',
    created_at: new Date().toISOString()
  } as User)
  const [session, setSession] = useState<Session | null>({
    access_token: 'mock-token',
    token_type: 'bearer',
    expires_in: 3600,
    refresh_token: 'mock-refresh-token',
    user: {
      id: '00000000-0000-0000-0000-000000000000',
      email: 'dev@predictflow.ai',
      user_metadata: { full_name: 'Dev User' },
      app_metadata: {},
      aud: 'authenticated',
      created_at: new Date().toISOString()
    } as User
  } as Session)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Authentification désactivée pour le développement
    /*
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    }

    getSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)

      if (event === 'SIGNED_IN') {
        if (pathname === '/auth') {
          setTimeout(() => {
            router.push('/dashboard')
          }, 0)
        }
      } else if (event === 'SIGNED_OUT') {
        setTimeout(() => {
          router.push('/auth')
        }, 0)
      }
    })

    return () => subscription.unsubscribe()
    */
    setLoading(false)
  }, [router, pathname])

  const signIn = async (email: string, password: string) => {
    // Mock login
    return { error: null }
  }

  const signUp = async (email: string, password: string) => {
    // Mock signup
    return { error: null }
  }

  const signOut = async () => {
    // Mock logout - simply redirect if needed or do nothing
    router.push('/')
  }

  const value = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}