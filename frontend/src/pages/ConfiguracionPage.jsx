import { useEffect, useState } from 'react'
import { DATA_NOTICE } from '../data/simulatedTransactions.js'
import { useAnalysis } from '../context/AnalysisContext.jsx'
import { fetchHealth, getApiBase } from '../services/api.js'

function ConfiguracionPage() {
  const { source, meta } = useAnalysis()
  const [threshold, setThreshold] = useState(meta?.contamination ?? 0.05)
  const [backendStatus, setBackendStatus] = useState('Comprobando...')
  const [supabaseStatus, setSupabaseStatus] = useState('Comprobando...')

  useEffect(() => {
    const apiBase = getApiBase()
    fetchHealth()
      .then((data) => {
        setBackendStatus(`Conectado (${apiBase})`)
        setSupabaseStatus(data.supabase?.message || 'Sin información')
      })
      .catch(() => {
        setBackendStatus(`No disponible (${apiBase}).`)
        setSupabaseStatus('No se pudo consultar el backend')
      })
  }, [])

  return (
    <section className="page">
      <div className="page-header">
        <h1>Configuración</h1>
        <p>Parámetros del prototipo. Isolation Forest se ejecuta en FastAPI al cargar un CSV.</p>
      </div>
      <div className="notice">{source === 'model' ? meta?.notice : DATA_NOTICE}</div>
      <div className="grid-charts">
        <article className="card card-body">
          <div className="card-title">Información del sistema</div>
          <div className="config-list">
            <div className="config-row">
              <span>Nombre</span>
              <strong>ANOMALY DETECTOR</strong>
            </div>
            <div className="config-row">
              <span>Uso</span>
              <strong>Herramienta interna de análisis</strong>
            </div>
            <div className="config-row">
              <span>Tipo de análisis</span>
              <strong>Detección de anomalías</strong>
            </div>
            <div className="config-row">
              <span>Alcance</span>
              <strong>Pagos presenciales históricos o simulados</strong>
            </div>
          </div>
        </article>
        <article className="card card-body">
          <div className="card-title">Información del modelo</div>
          <div className="config-list">
            <div className="config-row">
              <span>Modelo utilizado</span>
              <strong>Isolation Forest</strong>
            </div>
            <div className="config-row">
              <span>Estado</span>
              <strong>{source === 'model' ? 'Entrenado con el último CSV' : 'Listo para recibir un CSV'}</strong>
            </div>
            <div className="config-row">
              <span>Biblioteca</span>
              <strong>Scikit-learn (backend)</strong>
            </div>
            <div className="config-row">
              <span>Interpretación</span>
              <strong>No afirma fraude</strong>
            </div>
          </div>
        </article>
      </div>
      <article className="card card-body">
        <div className="card-title">Configuración del análisis</div>
        <label className="field" style={{ maxWidth: 420 }}>
          <span>Contaminación prevista (referencia): {Number(threshold).toFixed(2)}</span>
          <input
            className="range"
            type="range"
            min="0.01"
            max="0.25"
            step="0.01"
            value={threshold}
            onChange={(event) => setThreshold(Number(event.target.value))}
          />
        </label>
        <p className="muted" style={{ marginTop: '0.8rem' }}>
          La contaminación se envía al analizar el CSV en Cargar datos (valor por defecto 0.05).
          El score ordena casos para revisión; no es probabilidad de fraude. El sistema no se
          conecta a bancos, tarjetas ni POS reales.
        </p>
      </article>
      <article className="card card-body">
        <div className="card-title">Estado del sistema</div>
        <div className="config-list">
          <div className="config-row">
            <span>Frontend</span>
            <strong>{source === 'model' ? 'Mostrando resultado del modelo' : 'Sin datos cargados (esperando CSV)'}</strong>
          </div>
          <div className="config-row">
            <span>Backend FastAPI</span>
            <strong>{backendStatus}</strong>
          </div>
          <div className="config-row">
            <span>Supabase</span>
            <strong>{supabaseStatus}</strong>
          </div>
          <div className="config-row">
            <span>Isolation Forest</span>
            <strong>
              {source === 'model'
                ? `Último archivo: ${meta?.fileName} · ${meta?.anomalous} potencialmente anómalas`
                : 'Disponible en POST /api/analysis/upload'}
            </strong>
          </div>
        </div>
      </article>
    </section>
  )
}

export default ConfiguracionPage
