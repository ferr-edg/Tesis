import { useAuth } from '../../context/AuthContext.jsx'

function Topbar({ title, onMenu }) {
  const { user, logout } = useAuth()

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
