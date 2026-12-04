import { NavLink } from 'react-router-dom'
import { useAnalysis } from '../../context/AnalysisContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { ADMIN_ONLY_PATHS } from '../../data/demoUsers.js'

const ITEMS = [
  { to: '/', label: 'Dashboard', icon: HomeIcon },
  { to: '/transacciones', label: 'Transacciones', icon: ListIcon },
  { to: '/anomalias', label: 'Anomalías', icon: AlertIcon },
  { to: '/cargar-datos', label: 'Cargar datos', icon: UploadIcon },
  { to: '/reportes', label: 'Reportes', icon: ChartIcon },
  { to: '/solicitudes', label: 'Solicitudes', icon: BellIcon },
  { to: '/configuracion', label: 'Configuración', icon: GearIcon },
]

function Sidebar({ open, onNavigate }) {
  const { isAdmin } = useAuth()
  const { pendingAlertsCount } = useAnalysis()
  const items = ITEMS.filter((item) => isAdmin || !ADMIN_ONLY_PATHS.includes(item.to))

  return (
    <aside className={open ? 'sidebar open' : 'sidebar'}>
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">AD</div>
        <div>
          <strong>ANOMALY DETECTOR</strong>
          <span>Análisis inteligente de transacciones</span>
        </div>
      </div>
      <nav className="nav">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onNavigate}
            >
              <Icon />
              <span>{item.label}</span>
              {item.to === '/solicitudes' && isAdmin && pendingAlertsCount > 0 ? (
                <span className="nav-badge">{pendingAlertsCount}</span>
              ) : null}
            </NavLink>
          )
        })}
      </nav>
      <div className="sidebar-foot">Herramienta interna de análisis · Prototipo</div>
    </aside>
  )
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />
    </svg>
  )
}

function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 8v5M12 17h.01M10.2 4.8 2.8 18a2 2 0 0 0 1.8 3h14.8a2 2 0 0 0 1.8-3L13.8 4.8a2 2 0 0 0-3.6 0z" />
    </svg>
  )
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 16V6M8 10l4-4 4 4M5 18h14" />
    </svg>
  )
}

function ChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 19h16M7 16V9M12 16V5M17 16v-4" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0" />
    </svg>
  )
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.2 16.9l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7 4.2l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1A2 2 0 1 1 19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.7.9 1.1 1.5 1.1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </svg>
  )
}

export default Sidebar
