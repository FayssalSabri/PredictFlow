// app/profile/page.tsx
import ProtectedRoute from '../components/ProtectedRoute'
import ProfileContent from '../components/ProfileContent'

export const metadata = {
  title: 'Mon Profil - PredictFlow',
  description: 'Gérez votre profil utilisateur',
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  )
}