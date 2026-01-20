'use client'
import { useState } from 'react'
import { Mail, Phone, MapPin, Globe, Send, CheckCircle2, MessageSquare, Linkedin, Twitter } from 'lucide-react'

export default function ContactContent() {
    const [loading, setLoading] = useState(false)
    const [sent, setSent] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        await new Promise(resolve => setTimeout(resolve, 1500))
        setLoading(false)
        setSent(true)
    }

    return (
        <div className="pt-32 pb-24 bg-white overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header Section */}
                <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-bold uppercase tracking-widest mb-4">
                        Support & Business
                    </div>
                    <h1 className="text-5xl font-display font-bold text-secondary-900 tracking-tight leading-none">
                        Parlons de votre <span className="text-primary-600">Futur</span>.
                    </h1>
                    <p className="text-lg text-secondary-500 font-medium">
                        Une question technique ? Une demande de partenariat ? Nos experts vous répondent sous un cycle de 4h.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

                    {/* Contact Information & Map Visual */}
                    <div className="space-y-12">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <ContactInfoCard
                                icon={<Mail className="w-5 h-5" />}
                                label="E-mail"
                                value="solutions@predictflow.ia"
                                sub="Inquiries Générales"
                            />
                            <ContactInfoCard
                                icon={<Phone className="w-5 h-5" />}
                                label="Téléphone"
                                value="+33 1 78 94 56 00"
                                sub="Ligne Directe Support"
                            />
                        </div>

                        <div className="p-8 rounded-[2.5rem] bg-secondary-900 text-white relative h-96 overflow-hidden group shadow-2xl">
                            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]"></div>
                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-primary-400 font-bold text-[10px] uppercase tracking-widest">
                                        <MapPin className="w-4 h-4" /> Global Headquarters
                                    </div>
                                    <h3 className="text-2xl font-display font-bold">Paris, France</h3>
                                    <p className="text-secondary-400 text-xs font-medium">8 Rue de la Paix, 75002 Paris</p>
                                </div>

                                <div className="flex items-center gap-4">
                                    <SocialIcon icon={<Linkedin className="w-4 h-4" />} />
                                    <SocialIcon icon={<Twitter className="w-4 h-4" />} />
                                    <SocialIcon icon={<Globe className="w-4 h-4" />} />
                                </div>
                            </div>

                            {/* Abstract Data Map Decoration */}
                            <div className="absolute right-0 bottom-0 w-64 h-64 bg-primary-600/20 blur-[100px] pointer-events-none"></div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="card-premium p-10 relative overflow-hidden">
                        {sent ? (
                            <div className="py-20 text-center space-y-6 animate-in zoom-in-95 duration-500">
                                <div className="w-20 h-20 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto border border-success/20">
                                    <CheckCircle2 className="w-10 h-10" />
                                </div>
                                <h3 className="text-2xl font-display font-bold text-secondary-900">Message Transmis</h3>
                                <p className="text-secondary-500 font-medium">Votre requête est déjà en cours d'analyse par nos services. Un expert vous contactera très prochainement.</p>
                                <button onClick={() => setSent(false)} className="text-sm font-bold text-primary-600 uppercase tracking-widest hover:underline">Envoyer une autre demande</button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100">
                                        <MessageSquare className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-lg font-bold text-secondary-900 uppercase font-display tracking-wider">Formulaire d'Enquête</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput label="Nom Complet" placeholder="Jean Dupont" />
                                    <FormInput label="Structure Industrielle" placeholder="Suez, EDF, etc." />
                                </div>
                                <FormInput label="E-mail Professionnel" placeholder="jean@entreprise.com" type="email" />

                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest">Message / Contexte Projet</label>
                                    <textarea
                                        rows={5}
                                        placeholder="Décrivez vos besoins analytiques..."
                                        className="w-full px-4 py-3 bg-white border border-secondary-200 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 transition-all resize-none shadow-sm"
                                    ></textarea>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-4 bg-secondary-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-3 active:scale-95 shadow-xl shadow-secondary-900/10 hover:bg-secondary-800"
                                >
                                    {loading ? (
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    ) : (
                                        <>Envoyer la Requête <Send className="w-4 h-4" /></>
                                    )}
                                </button>
                                <p className="text-[10px] text-center text-secondary-400 font-medium">En envoyant ce formulaire, vous acceptez notre politique de gestion des données industrielles.</p>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

function ContactInfoCard({ icon, label, value, sub }: any) {
    return (
        <div className="p-6 rounded-[2rem] bg-secondary-50 border border-secondary-100/50 group hover:border-primary-200 transition-all shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-primary-600 border border-secondary-200 mb-6 group-hover:scale-110 transition-transform">
                {icon}
            </div>
            <div className="space-y-1">
                <p className="text-[9px] font-bold text-secondary-400 uppercase tracking-widest leading-none mb-1">{label}</p>
                <p className="text-sm font-bold text-secondary-900 leading-none">{value}</p>
                <p className="text-[10px] text-secondary-500 font-medium opacity-60 leading-none pt-1">{sub}</p>
            </div>
        </div>
    )
}

function FormInput({ label, placeholder, type = 'text' }: any) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] font-bold text-secondary-400 uppercase tracking-widest">{label}</label>
            <input
                type={type}
                placeholder={placeholder}
                className="w-full px-4 py-3 bg-white border border-secondary-200 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 transition-all shadow-sm"
            />
        </div>
    )
}

function SocialIcon({ icon }: { icon: any }) {
    return (
        <button className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white hover:text-secondary-900 transition-all border border-white/5">
            {icon}
        </button>
    )
}
