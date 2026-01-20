'use client'
import { Activity, ShieldCheck, Target, Users, Zap, Briefcase } from 'lucide-react'

export default function AboutContent() {
    return (
        <div className="pt-32 pb-24 bg-white overflow-hidden">
            {/* Hero Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative mb-24">
                <div className="max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-bold uppercase tracking-widest mb-6">
                        Notre Mission
                    </div>
                    <h1 className="text-5xl md:text-7xl font-display font-bold text-secondary-900 leading-[1.1] mb-8">
                        Réinventer la <span className="text-primary-600">Maintenance</span> par l'Intelligence.
                    </h1>
                    <p className="text-xl text-secondary-500 leading-relaxed font-medium">
                        PredictFlow est né de la vision d'un futur industriel où les pannes ne sont plus des imprévus, mais des événements anticipés avec une précision mathématique.
                    </p>
                </div>

                {/* Background Decorative Blob */}
                <div className="absolute -right-24 -top-24 w-[600px] h-[600px] bg-primary-500/5 rounded-full blur-3xl pointer-events-none -z-10"></div>
            </div>

            {/* Philosophy Section */}
            <div className="bg-secondary-50 py-24 border-y border-secondary-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        <ValueCard
                            icon={<Target className="w-6 h-6" />}
                            title="Précision Chirurgicale"
                            description="Nos algorithmes de Deep Learning atteignent un taux de fiabilité de 98% sur la détection des dérives sensorielles."
                        />
                        <ValueCard
                            icon={<ShieldCheck className="w-6 h-6" />}
                            title="Intégrité des Données"
                            description="Nous traitons vos données industrielles avec les plus hauts standards de chiffrement et de confidentialité."
                        />
                        <ValueCard
                            icon={<Briefcase className="w-6 h-6" />}
                            title="Excellence Opérationnelle"
                            description="Notre but ultime est d'éliminer totalement les temps d'arrêt non planifiés pour chaque client."
                        />
                    </div>
                </div>
            </div>

            {/* The Vision Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                    <div className="relative group">
                        <div className="absolute inset-0 bg-primary-600 rounded-[3rem] rotate-3 group-hover:rotate-1 transition-transform duration-700"></div>
                        <div className="relative aspect-square bg-secondary-900 rounded-[3rem] flex items-center justify-center overflow-hidden border border-white/10">
                            <Zap className="w-48 h-48 text-white opacity-20 absolute -right-12 -bottom-12 rotate-12" />
                            <Activity className="w-32 h-32 text-primary-500 animate-pulse" />
                        </div>
                    </div>
                    <div className="space-y-8">
                        <h2 className="text-4xl font-display font-bold text-secondary-900 leading-tight">L'ÈRE DE L'INDUSTRIE 4.0</h2>
                        <p className="text-secondary-500 leading-relaxed font-medium">
                            Nous construisons les outils de demain pour les industries critiques d'aujourd'hui. De l'énergie à l'aérospatiale, nos solutions permettent de visualiser l'invisible et de sécuriser les chaînes de valeur globales.
                        </p>
                        <div className="space-y-4">
                            <FeatureCheck text="Modélisation Dynamique des Assets" />
                            <FeatureCheck text="Prédiction à Large Spectre (LSTM / Transformer)" />
                            <FeatureCheck text="Interface de Contrôle Executive" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Team Info Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center border-t border-secondary-100">
                <div className="mb-16 space-y-4">
                    <Users className="w-12 h-12 text-primary-600 mx-auto" />
                    <h2 className="text-3xl font-display font-bold text-secondary-900">Une Équipe d'Experts</h2>
                    <p className="max-w-xl mx-auto text-secondary-500 font-medium">Ingénieurs IA, experts en maintenance industrielle et designers passionnés unis par une mission commune.</p>
                </div>
                <div className="bg-secondary-900 rounded-[3rem] p-12 text-white flex flex-col md:flex-row items-center justify-around gap-8">
                    <StatItem label="Chercheurs IA" value="12+" />
                    <StatItem label="Génies Support" value="24/7" />
                    <StatItem label="Clients Global" value="200+" />
                </div>
            </div>
        </div>
    )
}

function ValueCard({ icon, title, description }: any) {
    return (
        <div className="space-y-4 group">
            <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-primary-600 border border-secondary-200 shadow-sm group-hover:scale-110 transition-transform">
                {icon}
            </div>
            <h3 className="text-xl font-display font-bold text-secondary-900">{title}</h3>
            <p className="text-sm text-secondary-500 leading-relaxed font-medium">{description}</p>
        </div>
    )
}

function FeatureCheck({ text }: { text: string }) {
    return (
        <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-primary-100 flex items-center justify-center text-primary-600">
                <ShieldCheck className="w-3 h-3" />
            </div>
            <span className="text-sm font-bold text-secondary-900 uppercase tracking-wide">{text}</span>
        </div>
    )
}

function StatItem({ label, value }: { label: string, value: string }) {
    return (
        <div className="text-center">
            <div className="text-4xl font-display font-bold mb-1">{value}</div>
            <div className="text-[10px] font-bold text-primary-400 uppercase tracking-[0.2em]">{label}</div>
        </div>
    )
}
