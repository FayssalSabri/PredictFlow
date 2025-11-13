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
    <html lang="fr">
      <body className={inter.className}>
        <SupabaseProvider>
          <AuthProvider>
            <Navigation />
            <main>{children}</main>
            <DataSimulator />
          </AuthProvider>
        </SupabaseProvider>
      </body>
    </html>
  )
}