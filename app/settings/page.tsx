// app/settings/page.tsx
import ProtectedRoute from '../components/ProtectedRoute'
import SettingsContent from '../components/SettingsContent'

export const metadata = {
  title: 'Paramètres - PredictFlow',
  description: 'Configurez vos paramètres utilisateur',
}

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <SettingsContent />
    </ProtectedRoute>
  )
}