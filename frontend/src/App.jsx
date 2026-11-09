import { Navigate, Route, Routes } from 'react-router-dom'
import { AnalysisProvider } from './context/AnalysisContext.jsx'
import AppLayout from './layouts/AppLayout.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import TransaccionesPage from './pages/TransaccionesPage.jsx'
import AnomaliasPage from './pages/AnomaliasPage.jsx'
import CargarDatosPage from './pages/CargarDatosPage.jsx'
import ReportesPage from './pages/ReportesPage.jsx'
import ConfiguracionPage from './pages/ConfiguracionPage.jsx'

function App() {
  return (
    <AnalysisProvider>
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/transacciones" element={<TransaccionesPage />} />
        <Route path="/anomalias" element={<AnomaliasPage />} />
        <Route path="/cargar-datos" element={<CargarDatosPage />} />
        <Route path="/reportes" element={<ReportesPage />} />
        <Route path="/configuracion" element={<ConfiguracionPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </AnalysisProvider>
  )
}

export default App
