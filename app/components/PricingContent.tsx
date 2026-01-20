'use client'
import { Check, Zap, Shield, Globe, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function PricingContent() {
    const plans = [
        {
            name: 'Starter',
            price: '490',
            description: 'Pour les petites unités de production cherchant à digitaliser leur maintenance.',
            features: [
                'Jusqu\'à 5 équipements',
                'Analyses basiques en temps réel',
                'Historique de 30 jours',
                'Alertes par e-mail',
                'Support standard (48h)'
            ],
            cta: 'Commencer gratuitement',
            highlighted: false,
            icon: <Zap className="w-5 h-5" />
        },
        {
            name: 'Pro',
            price: '1,250',
            description: 'Optimisation avancée pour les usines cherchant une disponibilité maximale.',
            features: [
                'Jusqu\'à 50 équipements',
                'Prédictions IA avancées',
                'Historique illimité',
                'Alertes Push & SMS prioritaires',
                'Support Expert (4h)',
                'API d\'intégration standard'
            ],
            cta: 'Démarrer l\'essai gratuit',
            highlighted: true,
            icon: <Globe className="w-5 h-5 text-primary-600" />
        },
        {
            name: 'Enterprise',
            price: 'Sur devis',
            description: 'Solution sur mesure pour les infrastructures critiques et grands groupes.',
            features: [
                'Équipements illimités',
                'Modèles IA personnalisés',
                'Sécurité on-premise optionnelle',
                'Gestionnaire de compte dédié',
                'SLA garanti de 99.9%',
                'Intégration ERP complète'
            ],
            cta: 'Contacter la Vente',
            highlighted: false,
            icon: <Shield className="w-5 h-5" />
        }
    ]

    return (
        <div className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 bg-white overflow-hidden">
            <div className="max-w-7xl mx-auto">
                <div className="text-center space-y-4 mb-20 relative">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-bold uppercase tracking-widest mb-4">
                        Tarification Transparente
                    </div>
                    <h1 className="text-4xl md:text-6xl font-display font-bold text-secondary-900 tracking-tight">
                        Investissez dans la <span className="text-primary-600">Disponibilité</span>
                    </h1>
                    <p className="max-w-2xl mx-auto text-secondary-500 text-lg">
                        Des plans flexibles conçus pour s'adapter à la taille de votre parc industriel et à vos ambitions technologiques.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                    {plans.map((plan, idx) => (
                        <div
                            key={idx}
                            className={`relative p-8 rounded-[2.5rem] border transition-all duration-500 group ${plan.highlighted
                                    ? 'bg-secondary-900 text-white border-secondary-900 shadow-2xl shadow-primary-900/20 scale-105 z-10'
                                    : 'bg-white border-secondary-100 hover:border-primary-200 hover:shadow-xl'
                                }`}
                        >
                            {plan.highlighted && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-primary-600 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-lg">
                                    Le plus populaire
                                </div>
                            )}

                            <div className="flex items-center justify-between mb-8">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${plan.highlighted ? 'bg-white/10 text-white' : 'bg-secondary-50 text-secondary-900'}`}>
                                    {plan.icon}
                                </div>
                                <h3 className="text-xl font-display font-bold">{plan.name}</h3>
                            </div>

                            <div className="mb-6">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-display font-bold">{plan.price !== 'Sur devis' && '€'}{plan.price}</span>
                                    {plan.price !== 'Sur devis' && <span className={`text-sm font-medium ${plan.highlighted ? 'text-secondary-400' : 'text-secondary-500'}`}>/mois</span>}
                                </div>
                                <p className={`mt-4 text-sm leading-relaxed ${plan.highlighted ? 'text-secondary-400' : 'text-secondary-500'}`}>
                                    {plan.description}
                                </p>
                            </div>

                            <div className="space-y-4 mb-10 pt-8 border-t border-current/10">
                                {plan.features.map((feature, fIdx) => (
                                    <div key={fIdx} className="flex items-start gap-3">
                                        <Check className={`w-4 h-4 mt-0.5 shrink-0 ${plan.highlighted ? 'text-primary-400' : 'text-primary-600'}`} />
                                        <span className="text-sm font-medium">{feature}</span>
                                    </div>
                                ))}
                            </div>

                            <Link
                                href="/auth"
                                className={`w-full py-4 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${plan.highlighted
                                        ? 'bg-primary-600 text-white hover:bg-primary-500 shadow-xl shadow-primary-600/20'
                                        : 'bg-secondary-900 text-white hover:bg-secondary-800'
                                    }`}
                            >
                                {plan.cta} <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    ))}
                </div>

                {/* Feature Comparison Mini-Section */}
                <div className="mt-24 p-12 rounded-[3rem] bg-secondary-50 border border-secondary-100 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="max-w-md">
                        <h3 className="text-2xl font-display font-bold text-secondary-900 mb-2">Besoin d'une démonstration ?</h3>
                        <p className="text-secondary-500 text-sm">
                            Découvrez comment PredictFlow peut s'intégrer à vos systèmes existants avec nos experts solutions.
                        </p>
                    </div>
                    <Link href="/contact" className="btn-ghost border-secondary-200 px-8 py-4">
                        Demander une Démo Live
                    </Link>
                </div>
            </div>
        </div>
    )
}
