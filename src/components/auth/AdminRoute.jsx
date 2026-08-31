import { Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import PageLoader from '../ui/PageLoader'

// This guard only controls whether the admin UI renders. The real security
// boundary is server-side: every admin table write is gated by the
// public.is_admin() check inside Postgres RLS policies (see supabase-schema.sql),
// so even a modified frontend cannot write admin-only data as a normal user.
export default function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth()

  if (loading) return <PageLoader />
  if (!user || !isAdmin) return <Navigate to="/" replace />

  return children
}
