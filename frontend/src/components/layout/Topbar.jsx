function Topbar({ title, onMenu }) {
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
        <span className="status-pill hide-sm">Prototipo interno</span>
        <div className="user-chip">
          <span className="user-avatar">ET</span>
          <span>Encargado de tienda</span>
        </div>
      </div>
    </header>
  )
}

export default Topbar
