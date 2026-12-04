import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { ADMIN_ONLY_PATHS } from '../../data/demoUsers.js'

export function RequireAuth() {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (user.role !== 'administrador' && ADMIN_ONLY_PATHS.includes(location.pathname)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
