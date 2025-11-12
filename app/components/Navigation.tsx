'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import NotificationBell from './NotificationBell'
import ExportData from './ExportData'

export default function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-xl"></span>
            <span className="text-xl font-bold text-blue-600">PredictFlow</span>
          </Link>
          
          {/* Navigation principale */}
          <div className="flex space-x-8">
            <Link
              href="/dashboard"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                pathname === '/dashboard'
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              Dashboard
            </Link>
            <Link
              href="/equipment"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                pathname === '/equipment'
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              Équipements
            </Link>
            <Link
              href="/predictions"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                pathname === '/predictions'
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              Prédictions
            </Link>
          </div>

          {/* User menu avec nouvelles fonctionnalités */}
          <div className="flex items-center space-x-4">
            {/* 🔔 Notifications */}
            <NotificationBell />
            
            {/* 📤 Export */}
            <ExportData />
            
            {/* Lien de connexion */}
            <Link
              href="/auth"
              className="text-sm text-blue-600 hover:text-blue-800 px-3 py-1 border border-blue-300 rounded-md hover:bg-blue-50 transition-colors"
            >
              Connexion
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}