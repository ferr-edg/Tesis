import { Link } from 'react-router-dom'
import { useAnalysis } from '../../context/AnalysisContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

function Topbar({ title, onMenu }) {
  const { user, isAdmin, logout } = useAuth()
  const { pendingAlertsCount } = useAnalysis()

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button type="button" className="menu-toggle" onClick={onMenu} aria-label="Abrir menú">
          ☰
        </button>
        <div>
          <div className="topbar-title">{title}</div>
          <div className="muted">Sistema interno de análisis</div>
        </div>
      </div>
      <div className="topbar-meta">
        {isAdmin && pendingAlertsCount > 0 ? (
          <Link to="/solicitudes" className="alert-pill">
            {pendingAlertsCount} {pendingAlertsCount === 1 ? 'alerta pendiente' : 'alertas pendientes'}
          </Link>
        ) : null}
        <span className="status-pill hide-sm">{user?.roleLabel || 'Prototipo'}</span>
        <div className="user-chip">
          <span className="user-avatar">{user?.initials || 'AD'}</span>
          <span>{user?.name || 'Usuario'}</span>
        </div>
        <button type="button" className="btn btn-ghost logout-btn" onClick={logout}>
          Cerrar sesión
        </button>
      </div>
    </header>
  )
}

export default Topbar
