// app/layout.tsx
import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { SupabaseProvider } from './components/SupabaseProvider'
import Navigation from './components/Navigation'
import DataSimulator from './components/DataSimulator'
import { AuthProvider } from './contexts/AuthContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'PredictFlow - Predictive Maintenance System',
  description: 'Système de maintenance prédictive utilisant LSTM pour prédire les défaillances d\'équipements',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={inter.className}>
        <SupabaseProvider>
          <AuthProvider>
            <Navigation />
            <main>{children}</main>
            <DataSimulator />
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