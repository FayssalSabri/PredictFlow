// app/contact/page.tsx
import ContactContent from '../components/ContactContent'

export const metadata = {
    title: 'Contact - PredictFlow',
    description: 'Besoin d\'une démo ou d\'un support technique ? Contactez nos experts.',
}

export default function ContactPage() {
    return (
        <main className="min-h-screen">
            <ContactContent />
        </main>
    )
}
