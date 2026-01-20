// app/components/Navigation.tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import AdvancedNotificationBell from './AdvancedNotificationBell'
import ExportData from './ExportData'
import { useAuth } from '../contexts/AuthContext'
import { LogOut, User, Settings, LayoutDashboard, Database, Activity, Menu, X } from 'lucide-react'

export default function Navigation() {
  const pathname = usePathname()
  const { user, signOut, loading } = useAuth()
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    setIsUserMenuOpen(false)
  }

  if (pathname === '/auth') return null

  const isPublicPage = pathname === '/'

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled
        ? 'bg-white/70 backdrop-blur-xl border-b border-secondary-200/50 py-3 shadow-sm'
        : 'bg-transparent py-6'
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-12">
          {/* Logo */}
          <Link href={user ? "/dashboard" : "/"} className="flex items-center space-x-3 group">
            <div className="w-9 h-9 rounded-xl bg-secondary-900 flex items-center justify-center text-white shadow-xl shadow-black/10 group-hover:scale-105 transition-all duration-500">
              <span className="font-bold text-lg font-display">P</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-secondary-900 font-display">
              PredictFlow
            </span>
          </Link>

          {/* Desktop Public Content */}
          {!user && isPublicPage && (
            <div className="hidden md:flex items-center space-x-8">
              <Link href="#features" className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors">Fonctionnalités</Link>
              <Link href="/pricing" className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors">Tarifs</Link>
              <Link href="/about" className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors">À propos</Link>
              <Link href="/contact" className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors">Contact</Link>
            </div>
          )}

          {/* App Navigation (logged in) */}
          {user && (
            <div className="hidden md:flex items-center space-x-1.5 p-1 rounded-2xl bg-secondary-100/30 backdrop-blur-sm border border-secondary-200/50">
              <NavLink href="/dashboard" active={pathname === '/dashboard'} icon={<LayoutDashboard className="w-4 h-4" />}>
                Dashboard
              </NavLink>
              <NavLink href="/equipment" active={pathname === '/equipment'} icon={<Database className="w-4 h-4" />}>
                Équipements
              </NavLink>
              <NavLink href="/predictions" active={pathname === '/predictions'} icon={<Activity className="w-4 h-4" />}>
                Prédictions
              </NavLink>
            </div>
          )}

          {/* Actions / Auth */}
          <div className="flex items-center space-x-4">
            {loading ? (
              <div className="w-10 h-10 bg-secondary-100 rounded-full animate-pulse"></div>
            ) : user ? (
              <>
                <div className="hidden sm:flex items-center space-x-2 mr-2">
                  <AdvancedNotificationBell />
                  <ExportData />
                </div>

                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center space-x-2 p-1 pl-2.5 rounded-full hover:bg-white/50 border border-secondary-200/50 transition-all active:scale-95 bg-white/30 backdrop-blur-sm"
                  >
                    <span className="hidden sm:inline text-sm font-semibold text-secondary-700">
                      {user.email?.split('@')[0]}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold shadow-indigo-500/20 shadow-md">
                      {user.email?.charAt(0).toUpperCase()}
                    </div>
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-3 w-64 glass-panel rounded-2xl animate-step-up origin-top-right overflow-hidden p-2 z-[60]">
                      <div className="px-3 py-3 mb-2 border-b border-secondary-100">
                        <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest leading-none mb-1.5">Compte</p>
                        <p className="text-sm font-bold text-secondary-900 truncate">{user.email}</p>
                      </div>
                      <MenuItem href="/profile" icon={<User className="w-4 h-4" />}>Profil & Équipe</MenuItem>
                      <MenuItem href="/settings" icon={<Settings className="w-4 h-4" />}>Paramètres</MenuItem>
                      <div className="mt-2 pt-2 border-t border-secondary-100">
                        <button
                          onClick={handleSignOut}
                          className="flex w-full items-center px-3 py-2 text-sm font-semibold text-danger hover:bg-red-50 rounded-xl transition-all"
                        >
                          <LogOut className="w-4 h-4 mr-3" />
                          Déconnexion
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center space-x-2">
                <Link href="/auth" className="btn-ghost text-sm">Connexion</Link>
                <Link href="/auth" className="btn-primary text-sm px-6">S'inscrire</Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-secondary-600 hover:bg-secondary-100 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden glass-panel-dark border-x-0 border-t-0 rounded-none absolute w-full p-4 animate-fade-in z-40">
          <div className="space-y-4">
            {user ? (
              <>
                <Link href="/dashboard" className="block p-3 text-white font-medium">Dashboard</Link>
                <Link href="/equipment" className="block p-3 text-white font-medium">Équipements</Link>
                <Link href="/predictions" className="block p-3 text-white font-medium">Prédictions</Link>
              </>
            ) : (
              <>
                <Link href="/pricing" className="block p-3 text-secondary-900 font-medium">Tarifs</Link>
                <Link href="/about" className="block p-3 text-secondary-900 font-medium">À propos</Link>
                <Link href="/contact" className="block p-3 text-secondary-900 font-medium">Contact</Link>
                <Link href="/auth" className="block p-3 text-center btn-primary w-full mt-4">S'inscrire gratuitement</Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Click Outside Overlays */}
      {isUserMenuOpen && <div className="fixed inset-0 z-50 bg-transparent" onClick={() => setIsUserMenuOpen(false)} />}
    </nav>
  )
}

function NavLink({ href, active, children, icon }: { href: string; active: boolean; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center gap-2 ${active
        ? 'text-primary-700 bg-white shadow-sm shadow-black/5 ring-1 ring-black/5 scale-[1.02]'
        : 'text-secondary-500 hover:text-secondary-900 hover:bg-white/60'
        }`}
    >
      {icon && <span className={active ? 'text-primary-600' : 'text-secondary-400'}>{icon}</span>}
      {children}
    </Link>
  )
}

function MenuItem({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center px-3 py-2.5 text-sm font-semibold text-secondary-700 hover:bg-primary-50 hover:text-primary-700 rounded-xl transition-all group"
    >
      <span className="mr-3 text-secondary-400 group-hover:text-primary-500 transition-colors">{icon}</span>
      {children}
    </Link>
  )
}
