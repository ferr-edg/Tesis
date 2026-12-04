import { createContext, useContext, useMemo, useState } from 'react'
import { loginUser } from '../services/api.js'

const STORAGE_KEY = 'anomaly-detector-session'
const WELCOME_KEY = 'anomaly-detector-welcome-seen'
const AuthContext = createContext(null)

function readSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession)

  const value = useMemo(
    () => ({
      user,
      isAdmin: user?.role === 'administrador',
      async login(username, password) {
        try {
          const session = await loginUser(username, password)
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
          sessionStorage.removeItem(WELCOME_KEY)
          setUser(session)
          return { ok: true }
        } catch (exc) {
          return { ok: false, message: exc.message || 'No se pudo iniciar sesión.' }
        }
      },
      logout() {
        sessionStorage.removeItem(STORAGE_KEY)
        sessionStorage.removeItem(WELCOME_KEY)
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return value
}
