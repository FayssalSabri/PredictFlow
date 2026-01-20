// app/pricing/page.tsx
import PricingContent from '../components/PricingContent'

export const metadata = {
    title: 'Tarifs - PredictFlow',
    description: 'Découvrez nos plans flexibles pour la maintenance prédictive industrielle.',
}

export default function PricingPage() {
    return (
        <main className="min-h-screen">
            <PricingContent />
        </main>
    )
}
