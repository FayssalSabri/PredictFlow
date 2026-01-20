import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { ArrowRight, Activity, Cpu, Database, TrendingUp, ShieldCheck, Zap, BarChart3, Clock } from 'lucide-react'

const dynamic = 'force-dynamic'

async function getStats() {
  const { count: equipmentCount } = await supabase
    .from('equipment')
    .select('*', { count: 'exact', head: true })

  const { count: activeAlerts } = await supabase
    .from('predictions')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('alert_level', 'high')

  return {
    equipmentCount: equipmentCount || 0,
    activeAlerts: activeAlerts || 0
  }
}

export default async function Home() {
  const stats = await getStats()

  return (
    <div className="relative isolate">
      {/* Background Decorative Elements */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
        <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-primary-200 to-primary-600 opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)' }}></div>
      </div>

      {/* Hero Section */}
      <section className="pt-24 pb-16 sm:pt-32 sm:pb-24 lg:pt-40">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-8 flex justify-center">
              <div className="relative rounded-full px-3 py-1 text-sm leading-6 text-secondary-600 ring-1 ring-secondary-900/10 hover:ring-secondary-900/20 glass-panel">
                Propulsé par les moteurs LSTM v4.0. <Link href="/technology" className="font-semibold text-primary-600"><span className="absolute inset-0" aria-hidden="true"></span>En savoir plus <span aria-hidden="true">&rarr;</span></Link>
              </div>
            </div>
            <h1 className="text-4xl font-display font-bold tracking-tight text-secondary-900 sm:text-7xl animate-step-up">
              Maîtrisez l'avenir de votre <span className="text-gradient">maintenance</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-secondary-600 animate-step-up" style={{ animationDelay: '100ms' }}>
              PredictFlow utilise l'intelligence artificielle pour anticiper les défaillances industrielles avant qu'elles ne surviennent. Réduisez vos coûts opérationnels de <strong>30%</strong> dès le premier mois.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6 animate-step-up" style={{ animationDelay: '200ms' }}>
              <Link href="/dashboard" className="btn-primary">
                Démarrer maintenant
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/equipment" className="text-sm font-semibold leading-6 text-secondary-900 flex items-center gap-1 group">
                Voir la démo interactive <span aria-hidden="true" className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Metrics Bar */}
      <div className="mx-auto max-w-5xl px-6 lg:px-8 mb-24">
        <div className="grid grid-cols-2 gap-y-8 gap-x-6 text-center lg:grid-cols-4 glass-panel rounded-3xl p-8 border-white/50">
          {[
            { label: 'Équipements connectés', value: stats.equipmentCount, icon: Cpu },
            { label: 'Précision du modèle', value: '98.2%', icon: BarChart3 },
            { label: 'Délai d\'anticipation', value: '48h', icon: Clock },
            { label: 'Alertes Actives', value: stats.activeAlerts, icon: ShieldCheck, color: 'text-danger' },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center gap-y-2">
              <dt className="text-sm leading-6 text-secondary-600 flex items-center gap-1.5">
                <stat.icon className="w-4 h-4 text-primary-500" />
                {stat.label}
              </dt>
              <dd className={`text-3xl font-display font-bold tracking-tight ${stat.color || 'text-secondary-900'}`}>
                {stat.value}
              </dd>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Bento Grid */}
      <section className="py-24 sm:py-32 bg-secondary-50/50">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl lg:text-center mb-16">
            <h2 className="text-base font-semibold leading-7 text-primary-600 uppercase tracking-wider">Plateforme SaaS</h2>
            <p className="mt-2 text-3xl font-display font-bold tracking-tight text-secondary-900 sm:text-4xl">
              Tout ce dont vous avez besoin pour une maintenance 4.0
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              {[
                {
                  name: 'Monitoring Temps Réel',
                  description: 'Flux de données IoT continu avec visualisation instantanée des métriques critiques comme les vibrations et la température.',
                  icon: Activity,
                },
                {
                  name: 'IA Prédictive LSTM',
                  description: 'Nos modèles de Deep Learning analysent les séries temporelles pour détecter les micro-anomalies invisibles à l\'œil nu.',
                  icon: Zap,
                },
                {
                  name: 'Flux de Travail Automatisé',
                  description: 'Génération automatique d\'ordres de travail et de rapports de conformité dès qu\'un risque est détecté.',
                  icon: Database,
                },
              ].map((feature) => (
                <div key={feature.name} className="card-premium">
                  <dt className="flex flex-col gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-white shadow-lg shadow-primary-200">
                      <feature.icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="text-xl font-display font-bold leading-7 text-secondary-900">{feature.name}</span>
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-secondary-600">
                    <p className="flex-auto">{feature.description}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative isolate px-6 py-24 sm:py-32 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-display font-bold tracking-tight text-secondary-900 sm:text-4xl">
            Prêt à transformer votre stratégie de maintenance ?
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-secondary-600">
            Rejoignez les leaders de l'industrie qui font confiance à PredictFlow pour sécuriser leurs opérations et maximiser leur productivité.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link href="/auth" className="btn-primary scale-110">
              Commencer l'essai gratuit
            </Link>
            <Link href="/contact" className="text-sm font-semibold leading-6 text-secondary-900">
              Contacter le support <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}