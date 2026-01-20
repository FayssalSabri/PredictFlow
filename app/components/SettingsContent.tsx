'use client'
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import {
  Settings,
  Bell,
  Shield,
  Palette,
  Globe,
  Lock,
  Smartphone,
  Mail,
  Trash2,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  Zap,
  Moon
} from 'lucide-react'

export default function SettingsContent() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [activeTab, setActiveTab] = useState('general')

  const [settings, setSettings] = useState({
    notifications: true,
    email_alerts: true,
    dark_mode: false,
    language: 'fr',
    timezone: 'Europe/Paris',
    two_factor: false
  })

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      await new Promise(resolve => setTimeout(resolve, 800))
      setMessage('✅ Configuration sauvegardée avec succès.')
    } catch (error: any) {
      setMessage(`❌ Erreur: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleChangePassword = async () => {
    setLoading(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user?.email || '', {
        redirectTo: `${window.location.origin}/auth/callback`,
      })

      if (error) {
        setMessage(`❌ Erreur: ${error.message}`)
      } else {
        setMessage('✅ Un lien de réinitialisation a été envoyé à votre adresse email.')
      }
    } catch (error: any) {
      setMessage(`❌ Erreur: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-secondary-50/50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <nav className="flex mb-2" aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2 text-[10px] font-bold text-secondary-400 uppercase tracking-widest">
                <li>Système</li>
                <li><span className="mx-2 opacity-30">/</span></li>
                <li className="text-primary-600">Configuration</li>
              </ol>
            </nav>
            <h1 className="text-3xl font-display font-bold text-secondary-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100/50">
                <Settings className="w-5 h-5" />
              </div>
              Paramètres Système
            </h1>
            <p className="text-secondary-500 text-sm font-medium">Configurez l'intelligence et les préférences de votre plateforme PredictFlow.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-full items-start">

          {/* Sidebar Nav */}
          <div className="lg:col-span-1 bg-white p-2 rounded-3xl border border-secondary-100 shadow-sm space-y-1">
            <TabButton active={activeTab === 'general'} onClick={() => setActiveTab('general')} label="Général" icon={<Globe className="w-4 h-4" />} />
            <TabButton active={activeTab === 'notifications'} onClick={() => setActiveTab('notifications')} label="Notifications" icon={<Bell className="w-4 h-4" />} />
            <TabButton active={activeTab === 'security'} onClick={() => setActiveTab('security')} label="Sécurité" icon={<Shield className="w-4 h-4" />} />
            <TabButton active={activeTab === 'preferences'} onClick={() => setActiveTab('preferences')} label="Interface" icon={<Palette className="w-4 h-4" />} />
          </div>

          {/* Settings Canvas */}
          <div className="lg:col-span-3 space-y-6">
            <div className="card-premium p-8">

              {message && (
                <div className={`mb-8 p-4 rounded-xl text-xs font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${message.includes('❌')
                    ? 'bg-danger/10 text-danger border border-danger/20'
                    : 'bg-success/10 text-success border border-success/20'
                  }`}>
                  {message.includes('✅') ? <ShieldCheck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                  {message}
                </div>
              )}

              {activeTab === 'general' && (
                <form onSubmit={handleSaveSettings} className="space-y-8">
                  <SectionTitle title="Localisation & Synchro" sub="Définissez les standards temporels de vos diagnostics." />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <SelectGroup
                      label="Langue du Dashboard"
                      value={settings.language}
                      onChange={(e: any) => setSettings({ ...settings, language: e.target.value })}
                      options={[
                        { value: 'fr', label: 'Français (Standard)' },
                        { value: 'en', label: 'English (Industrial)' },
                        { value: 'de', label: 'Deutsch (Precision)' }
                      ]}
                    />
                    <SelectGroup
                      label="Fuseau Horaire"
                      value={settings.timezone}
                      onChange={(e: any) => setSettings({ ...settings, timezone: e.target.value })}
                      options={[
                        { value: 'Europe/Paris', label: 'Europe/Paris (UTC+1)' },
                        { value: 'UTC', label: 'Temps Universel (UTC)' },
                        { value: 'America/New_York', label: 'Eastern Standard (EST)' }
                      ]}
                    />
                  </div>
                  <div className="pt-8 border-t border-secondary-100 flex justify-end">
                    <button type="submit" disabled={loading} className="btn-primary py-3 px-10 active:scale-95 shadow-lg shadow-primary-600/10">
                      {loading ? 'Application...' : 'Mettre à Jour'}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-8">
                  <SectionTitle title="Centrale d'Alertes" sub="Configurez la réactivité du moteur prédictif." />
                  <div className="space-y-2 divide-y divide-secondary-50">
                    <ToggleCell
                      label="Alertes Push Temps Réel"
                      description="Recevez les dérives critiques instantanément sur votre appareil."
                      active={settings.notifications}
                      onToggle={() => setSettings({ ...settings, notifications: !settings.notifications })}
                      icon={<Smartphone className="w-5 h-5" />}
                    />
                    <ToggleCell
                      label="Rapports Analytiques E-mail"
                      description="Envoi quotidien de la synthèse de santé du parc."
                      active={settings.email_alerts}
                      onToggle={() => setSettings({ ...settings, email_alerts: !settings.email_alerts })}
                      icon={<Mail className="w-5 h-5" />}
                    />
                    <ToggleCell
                      label="Notifications d'Équipe"
                      description="Partagez les alertes critiques avec les techniciens d'astreinte."
                      active={true}
                      onToggle={() => { }}
                      icon={<Globe className="w-5 h-5" />}
                      disabled
                    />
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-8">
                  <SectionTitle title="Protocole d'Accès" sub="Gérez la sécurité de votre infrastructure de données." />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-3xl bg-secondary-900 text-white relative overflow-hidden group">
                      <div className="absolute right-0 bottom-0 opacity-5 -rotate-12 translate-x-4 translate-y-4 group-hover:scale-110 transition-transform">
                        <Lock className="w-24 h-24" />
                      </div>
                      <h4 className="text-sm font-display font-bold mb-2">Authentification</h4>
                      <p className="text-secondary-400 text-[10px] mb-6 leading-relaxed">Réinitialisez votre clé d'accès principale pour garantir l'intégrité du compte.</p>
                      <button onClick={handleChangePassword} disabled={loading} className="w-full py-2.5 bg-white/10 hover:bg-white hover:text-secondary-900 rounded-xl text-[10px] font-bold uppercase tracking-widest border border-white/10 transition-all active:scale-95">
                        Lancer Procédure Reset
                      </button>
                    </div>

                    <div className="p-6 rounded-3xl bg-white border border-secondary-100 flex flex-col justify-between">
                      <div className="flex items-start justify-between">
                        <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div className="text-[9px] font-bold text-success uppercase tracking-widest">Recommandé</div>
                      </div>
                      <div className="mt-4">
                        <h4 className="text-sm font-bold text-secondary-900 mb-1">Double Authentification (2FA)</h4>
                        <p className="text-secondary-500 text-[10px] leading-relaxed">Ajoutez une couche de protection biométrique ou par jeton.</p>
                      </div>
                      <button className="mt-6 w-full py-2.5 bg-secondary-50 text-secondary-900 rounded-xl text-[10px] font-bold uppercase tracking-widest border border-secondary-100 hover:bg-white hover:border-primary-500 transition-all">
                        Activer 2FA
                      </button>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-danger/10">
                    <button className="flex items-center gap-2 text-[10px] font-bold text-danger opacity-70 hover:opacity-100 tracking-widest uppercase transition-all">
                      <Trash2 className="w-3.5 h-3.5" /> Supprimer Définitivement le Compte
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'preferences' && (
                <div className="space-y-8">
                  <SectionTitle title="Expérience Visuelle" sub="Personnalisez le cockpit de surveillance." />
                  <div className="p-6 rounded-3xl bg-secondary-50/50 border border-secondary-100 flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-secondary-900 border border-secondary-200 shadow-sm group-hover:rotate-12 transition-transform">
                        <Moon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-secondary-900 mb-1">Mode High-Contrast Dark</h4>
                        <p className="text-secondary-500 text-[10px]">Optimisé pour une lecture prolongée en salle de contrôle.</p>
                      </div>
                    </div>
                    <div className="flex bg-white rounded-xl p-1 border border-secondary-200">
                      <button className="px-4 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest bg-secondary-100 text-secondary-900 shadow-sm">Light (Actif)</button>
                      <button className="px-4 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest text-secondary-400 opacity-50 cursor-not-allowed">Dark</button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Context Card */}
            <div className="bg-primary-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group shadow-2xl shadow-primary-900/10">
              <div className="absolute right-0 top-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-1000">
                <Zap className="w-48 h-48" />
              </div>
              <div className="relative z-10 max-w-lg">
                <h3 className="text-2xl font-display font-bold mb-3">Support Expert 24/7</h3>
                <p className="text-primary-200 text-sm leading-relaxed opacity-80 mb-8">Votre configuration PredictFlow est surveillée par nos ingénieurs système pour garantir une disponibilité de 99.9%.</p>
                <button className="px-8 py-3 bg-white text-primary-900 rounded-2xl text-[10px] font-bold uppercase tracking-widest active:scale-95 transition-all shadow-xl">
                  Contacter Support Système
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function SectionTitle({ title, sub }: { title: string, sub: string }) {
  return (
    <div className="mb-8">
      <h3 className="text-lg font-display font-bold text-secondary-900 leading-none">{title}</h3>
      <p className="text-secondary-500 text-xs mt-1.5 font-medium">{sub}</p>
    </div>
  )
}

function TabButton({ active, onClick, label, icon }: any) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-xs font-bold transition-all ${active
          ? 'bg-secondary-900 text-white shadow-xl shadow-secondary-900/10'
          : 'text-secondary-500 hover:text-secondary-900 hover:bg-secondary-50'
        }`}
    >
      <div className="flex items-center gap-3">
        <span className={active ? 'text-primary-400' : 'text-secondary-400'}>{icon}</span>
        {label}
      </div>
      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${active ? 'translate-x-0' : '-translate-x-2 opacity-0'}`} />
    </button>
  )
}

function SelectGroup({ label, value, onChange, options }: any) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={onChange}
          className="w-full pl-4 pr-10 py-3 bg-white border border-secondary-200 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 appearance-none shadow-sm"
        >
          {options.map((opt: any) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400 pointer-events-none" />
      </div>
    </div>
  )
}

function ToggleCell({ label, description, active, onToggle, icon, disabled = false }: any) {
  return (
    <div className={`py-6 flex items-center justify-between ${disabled ? 'opacity-50' : 'group'}`}>
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${active
            ? 'bg-primary-50 text-primary-600 border border-primary-100/50'
            : 'bg-secondary-50 text-secondary-400 border border-secondary-100'
          }`}>
          {icon}
        </div>
        <div>
          <h4 className="text-sm font-bold text-secondary-900 leading-none mb-1.5">{label}</h4>
          <p className="text-secondary-500 text-[11px] font-medium leading-relaxed">{description}</p>
        </div>
      </div>
      <button
        onClick={onToggle}
        disabled={disabled}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${active ? 'bg-primary-600' : 'bg-secondary-200'
          }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${active ? 'translate-x-5' : 'translate-x-0'
            }`}
        />
      </button>
    </div>
  )
}

function ChevronDown(props: any) {
  return (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  )
}