'use client'
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import {
  User as UserIcon,
  Mail,
  Key,
  Calendar,
  ShieldCheck,
  Zap,
  ArrowRight,
  UserCheck,
  CreditCard,
  History
} from 'lucide-react'

export default function ProfileContent() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [formData, setFormData] = useState({
    full_name: '',
    email: user?.email || '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user?.id,
          full_name: formData.full_name,
          email: user?.email,
          updated_at: new Date().toISOString(),
        })

      if (error) {
        setMessage(`❌ Erreur: ${error.message}`)
      } else {
        setMessage('✅ Profil mis à jour avec succès!')
      }
    } catch (error: any) {
      setMessage(`❌ Erreur: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-secondary-50/50 pt-24 pb-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <nav className="flex mb-2" aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2 text-[10px] font-bold text-secondary-400 uppercase tracking-widest">
                <li>Compte</li>
                <li><span className="mx-2 opacity-30">/</span></li>
                <li className="text-primary-600">Mon Profil</li>
              </ol>
            </nav>
            <h1 className="text-3xl font-display font-bold text-secondary-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100/50">
                <UserIcon className="w-5 h-5" />
              </div>
              Paramètres du Profil
            </h1>
            <p className="text-secondary-500 text-sm font-medium">Gérez votre identité numérique et vos accès PredictFlow.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column: User Card & Stats */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card-premium p-6 text-center group">
              <div className="relative inline-block mb-4">
                <div className="w-24 h-24 rounded-3xl bg-primary-600 flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-primary-500/20 group-hover:scale-105 transition-transform duration-500 border-4 border-white">
                  {user?.email?.charAt(0).toUpperCase()}
                </div>
                <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-xl bg-success flex items-center justify-center text-white border-4 border-white shadow-lg">
                  <UserCheck className="w-4 h-4" />
                </div>
              </div>
              <h3 className="text-xl font-display font-bold text-secondary-900 mt-2">{formData.full_name || 'Utilisateur'}</h3>
              <p className="text-sm font-medium text-secondary-500 mb-6">{user?.email}</p>

              <div className="grid grid-cols-2 gap-3 pt-6 border-t border-secondary-100">
                <div className="p-3 rounded-2xl bg-secondary-50 border border-secondary-100/50">
                  <div className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest mb-1">Grade</div>
                  <div className="text-xs font-bold text-secondary-900">Expert IA</div>
                </div>
                <div className="p-3 rounded-2xl bg-secondary-50 border border-secondary-100/50">
                  <div className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest mb-1">Réseau</div>
                  <div className="text-xs font-bold text-success flex items-center justify-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></div>
                    Actif
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-secondary-900 rounded-[2rem] p-6 text-white overflow-hidden relative group">
              <div className="absolute right-0 bottom-0 opacity-10 -rotate-12 translate-x-4 translate-y-4 group-hover:scale-110 transition-transform duration-700">
                <Zap className="w-32 h-32" />
              </div>
              <h3 className="text-sm font-display font-bold mb-2">PredictFlow Pro</h3>
              <p className="text-secondary-400 text-xs mb-4 leading-relaxed">Votre abonnement actuel expire dans 14 jours.</p>
              <button className="w-full py-3 bg-white/10 hover:bg-white hover:text-secondary-900 backdrop-blur-md rounded-xl text-[10px] font-bold uppercase tracking-widest border border-white/10 transition-all active:scale-95 flex items-center justify-center gap-2">
                Passer au plan Expert <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Right Column: Information Form */}
          <div className="lg:col-span-2 space-y-8">
            <div className="card-premium p-8">
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-secondary-100">
                <h3 className="text-sm font-bold font-display uppercase tracking-widest text-secondary-400">Informations Personnelles</h3>
                <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded border border-primary-100 uppercase tracking-widest">Standard Industriel</span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormGroup
                    label="Nom Complet"
                    id="full_name"
                    icon={<UserIcon className="w-4 h-4" />}
                    placeholder="ex: Jean Dupont"
                    value={formData.full_name}
                    onChange={(e: any) => setFormData({ ...formData, full_name: e.target.value })}
                  />
                  <FormGroup
                    label="Adresse Email"
                    id="email"
                    icon={<Mail className="w-4 h-4" />}
                    value={formData.email}
                    disabled
                    subLabel="Non modifiable"
                  />
                  <FormGroup
                    label="Identifiant Unique (UUID)"
                    id="user_id"
                    icon={<Key className="w-4 h-4" />}
                    value={user?.id || ''}
                    disabled
                    fontMono
                  />
                  <FormGroup
                    label="Date d'Adhésion"
                    id="member_since"
                    icon={<Calendar className="w-4 h-4" />}
                    value={user?.created_at ? new Date(user.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '...'}
                    disabled
                  />
                </div>

                {message && (
                  <div className={`p-4 rounded-xl text-xs font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${message.includes('❌')
                      ? 'bg-danger/10 text-danger border border-danger/20'
                      : 'bg-success/10 text-success border border-success/20'
                    }`}>
                    {message.includes('✅') ? <ShieldCheck className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                    {message}
                  </div>
                )}

                <div className="flex justify-end pt-6 border-t border-secondary-100">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary py-3 px-8 shadow-lg shadow-primary-600/10 active:scale-95"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Enregistrement...
                      </div>
                    ) : 'Enregistrer les Modifications'}
                  </button>
                </div>
              </form>
            </div>

            {/* Account Activity Mini Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <ProfileStatCard label="Dernier Sync" value={user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString('fr-FR') : 'Aujourd\'hui'} icon={<History className="w-4 h-4" />} />
              <ProfileStatCard label="Facturation" value="MENSUEL" icon={<CreditCard className="w-4 h-4" />} />
              <ProfileStatCard label="Identité" value="Vérifiée" icon={<ShieldCheck className="w-4 h-4" />} color="text-success" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FormGroup({ label, id, icon, placeholder, value, onChange, disabled = false, subLabel, fontMono = false }: any) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest flex items-center justify-between">
        {label}
        {subLabel && <span className="text-[9px] normal-case opacity-60 font-medium italic">{subLabel}</span>}
      </label>
      <div className="relative group/input">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400 group-focus-within/input:text-primary-500 transition-colors">
          {icon}
        </div>
        <input
          type="text"
          id={id}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className={`w-full pl-10 pr-4 py-3 bg-white border border-secondary-200 rounded-xl text-sm outline-none transition-all shadow-sm ${disabled
              ? 'bg-secondary-50/50 text-secondary-500 cursor-not-allowed border-secondary-100'
              : 'focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500'
            } ${fontMono ? 'font-mono text-xs' : 'font-medium'}`}
        />
      </div>
    </div>
  )
}

function ProfileStatCard({ label, value, icon, color = 'text-primary-600' }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-secondary-100 shadow-sm flex items-center gap-4 group transition-all hover:shadow-md">
      <div className={`w-10 h-10 rounded-xl bg-secondary-50 flex items-center justify-center ${color} border border-secondary-100/50 group-hover:scale-105 transition-transform`}>
        {icon}
      </div>
      <div>
        <div className="text-[9px] font-bold text-secondary-400 uppercase tracking-widest mb-1 leading-none">{label}</div>
        <div className="text-xs font-bold text-secondary-900 leading-none">{value}</div>
      </div>
    </div>
  )
}