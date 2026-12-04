import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { DEMO_USERS } from '../data/demoUsers.js'
import { useAuth } from '../context/AuthContext.jsx'

function LoginPage() {
  const { user, login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) {
    return <Navigate to="/" replace />
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const result = await login(username, password)
      if (!result.ok) {
        setError(result.message)
      }
    } finally {
      setLoading(false)
    }
  }

  function fill(account) {
    setUsername(account.username)
    setPassword(account.password)
    setError('')
  }

  return (
    <main className="login-screen">
      <section className="login-card">
        <div className="welcome-mark" aria-hidden="true">
          AD
        </div>
        <h1>Iniciar sesión</h1>
        <p className="muted login-intro">
          Acceso interno al análisis de transacciones. Elige el perfil de demostración o escribe
          las credenciales.
        </p>
        <div className="login-roles">
          {DEMO_USERS.map((account) => (
            <button
              key={account.role}
              type="button"
              className={`login-role${username === account.username ? ' active' : ''}`}
              onClick={() => fill(account)}
            >
              <strong>{account.roleLabel}</strong>
              <span>{account.description}</span>
            </button>
          ))}
        </div>
        <form className="login-form" onSubmit={submit}>
          <label className="field">
            <span>Usuario</span>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              placeholder="admin o trabajador"
              required
            />
          </label>
          <label className="field">
            <span>Contraseña</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              placeholder="Contraseña de demostración"
              required
            />
          </label>
          {error ? <p className="login-error">{error}</p> : null}
          <button type="submit" className="btn btn-primary login-submit" disabled={loading}>
            {loading ? 'Validando…' : 'Entrar'}
          </button>
        </form>
        <p className="muted login-hint">
          Prototipo: administrador <code>admin</code> / <code>admin123</code> · trabajador{' '}
          <code>trabajador</code> / <code>tienda123</code>
        </p>
      </section>
    </main>
  )
}

export default LoginPage
