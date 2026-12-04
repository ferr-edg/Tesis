import { Navigate, Route, Routes } from 'react-router-dom'
import { AnalysisProvider } from './context/AnalysisContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { RequireAuth } from './components/auth/RequireAuth.jsx'
import AppLayout from './layouts/AppLayout.jsx'
import LoginPage from './pages/LoginPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import TransaccionesPage from './pages/TransaccionesPage.jsx'
import AnomaliasPage from './pages/AnomaliasPage.jsx'
import CargarDatosPage from './pages/CargarDatosPage.jsx'
import ReportesPage from './pages/ReportesPage.jsx'
import SolicitudesPage from './pages/SolicitudesPage.jsx'
import ConfiguracionPage from './pages/ConfiguracionPage.jsx'

function App() {
  return (
    <AuthProvider>
      <AnalysisProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/transacciones" element={<TransaccionesPage />} />
              <Route path="/anomalias" element={<AnomaliasPage />} />
              <Route path="/cargar-datos" element={<CargarDatosPage />} />
              <Route path="/reportes" element={<ReportesPage />} />
              <Route path="/solicitudes" element={<SolicitudesPage />} />
              <Route path="/configuracion" element={<ConfiguracionPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnalysisProvider>
    </AuthProvider>
  )
}

export default App
