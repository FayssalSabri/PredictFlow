// app/layout.tsx
import './globals.css'
import type { Metadata } from 'next'
import { Inter, Outfit } from 'next/font/google'
import { SupabaseProvider } from './components/SupabaseProvider'
import Navigation from './components/Navigation'
import { AuthProvider } from './contexts/AuthContext'
import Footer from './components/Footer'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
})

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export const metadata: Metadata = {
  title: 'PredictFlow | AI-Powered Predictive Maintenance',
  description: 'Enterprise-grade predictive maintenance system using high-fidelity LSTM models to anticipate equipment failure with 94%+ accuracy.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={`${inter.variable} ${outfit.variable}`} suppressHydrationWarning>
      <body
        className="min-h-screen bg-white text-secondary-900 antialiased font-sans selection:bg-primary-100 selection:text-primary-900"
        suppressHydrationWarning
      >
        <SupabaseProvider>
          <AuthProvider>
            <div className="relative flex min-h-screen flex-col">
              <Navigation />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </AuthProvider>
        </SupabaseProvider>

        {/* Script pour nettoyer les attributs ajoutés par les extensions */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Nettoyer les attributs ajoutés par les extensions browser
              if (typeof window !== 'undefined') {
                // Supprimer les attributs communs ajoutés par les extensions
                const attributesToRemove = [
                  'data-qb-installed',
                  'data-cb-script-injected',
                  'data-gramm',
                  'data-gramm_editor'
                ];
                
                attributesToRemove.forEach(attr => {
                  if (document.documentElement.hasAttribute(attr)) {
                    document.documentElement.removeAttribute(attr);
                  }
                });
                
                // Nettoyer aussi le body au cas où
                attributesToRemove.forEach(attr => {
                  if (document.body.hasAttribute(attr)) {
                    document.body.removeAttribute(attr);
                  }
                });
              }
            `,
          }}
        />
      </body>
    </html>
  )
}