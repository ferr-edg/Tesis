import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar.jsx'
import Topbar from '../components/layout/Topbar.jsx'
import WelcomeModal from '../components/layout/WelcomeModal.jsx'

const TITLES = {
  '/': 'Dashboard',
  '/transacciones': 'Transacciones',
  '/anomalias': 'Anomalías',
  '/cargar-datos': 'Cargar datos',
  '/reportes': 'Reportes',
  '/solicitudes': 'Solicitudes de cambio',
  '/configuracion': 'Configuración',
}

function AppLayout() {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const title = TITLES[location.pathname] || 'ANOMALY DETECTOR'

  return (
    <div className="app-shell">
      {sidebarOpen ? (
        <button
          type="button"
          className="overlay"
          aria-label="Cerrar menú"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      <div className="main-area">
        <Topbar title={title} onMenu={() => setSidebarOpen((value) => !value)} />
        <main className="content">
          <Outlet />
        </main>
      </div>
      <WelcomeModal />
    </div>
  )
}

export default AppLayout
