// app/about/page.tsx
import AboutContent from '../components/AboutContent'

export const metadata = {
    title: 'À propos - PredictFlow',
    description: 'Notre vision de la maintenance prédictive et de l\'Industrie 4.0.',
}

export default function AboutPage() {
    return (
        <main className="min-h-screen">
            <AboutContent />
        </main>
    )
}
