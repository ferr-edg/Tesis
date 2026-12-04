import { useRef, useState } from 'react'
import DataTable from '../components/common/DataTable.jsx'
import ResultBadge from '../components/common/ResultBadge.jsx'
import { DATA_NOTICE } from '../data/simulatedTransactions.js'
import { useAnalysis } from '../context/AnalysisContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getApiBase, uploadTransactionsCsv } from '../services/api.js'
import { formatDate, formatMoney, formatScore } from '../utils/formatters.js'

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/).filter(Boolean)
  if (lines.length === 0) {
    return { headers: [], rows: [] }
  }
  const headers = lines[0].split(',').map((item) => item.trim())
  const rows = lines.slice(1).map((line, index) => {
    const values = line.split(',').map((item) => item.trim())
    const row = { id: `csv-${index + 1}` }
    headers.forEach((header, i) => {
      row[header || `columna_${i + 1}`] = values[i] ?? ''
    })
    return row
  })
  return { headers, rows }
}

const resultColumns = [
  { key: 'id', label: 'ID' },
  { key: 'date', label: 'Fecha', render: (row) => formatDate(row.date) },
  { key: 'time', label: 'Hora' },
  { key: 'amount', label: 'Monto', render: (row) => formatMoney(row.amount) },
  { key: 'paymentMethod', label: 'Método' },
  { key: 'category', label: 'Categoría' },
  { key: 'result', label: 'Resultado', render: (row) => <ResultBadge result={row.result} /> },
  { key: 'anomalyScore', label: 'Score', render: (row) => formatScore(row.anomalyScore) },
]

function CargarDatosPage() {
  const inputRef = useRef(null)
  const { user } = useAuth()
  const { applyAnalysis, restoreSimulated, source, meta } = useAnalysis()
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [fileName, setFileName] = useState('')
  const [status, setStatus] = useState('Sin archivo')
  const [preview, setPreview] = useState({ headers: [], rows: [] })
  const [contamination, setContamination] = useState(0.05)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [analyzed, setAnalyzed] = useState(null)

  function handleFile(selected) {
    if (!selected) return
    setError('')
    setAnalyzed(null)
    if (!selected.name.toLowerCase().endsWith('.csv')) {
      setFile(null)
      setFileName(selected.name)
      setStatus('Formato no válido. Selecciona un archivo CSV.')
      setPreview({ headers: [], rows: [] })
      return
    }

    setFile(selected)
    setFileName(selected.name)
    setStatus('Archivo listo. Vista previa local; aún no se envía al modelo.')
    const reader = new FileReader()
    reader.onload = () => {
      setPreview(parseCsv(String(reader.result || '')))
    }
    reader.onerror = () => {
      setStatus('No se pudo leer el archivo.')
    }
    reader.readAsText(selected)
  }

  async function analyze() {
    if (!file) {
      setError('Selecciona un archivo CSV antes de analizar.')
      return
    }
    setLoading(true)
    setError('')
    setStatus('Enviando a FastAPI e Isolation Forest...')
    try {
      const payload = await uploadTransactionsCsv(file, contamination, user?.id)
      applyAnalysis(payload)
      setAnalyzed(payload)
      setStatus(
        `Análisis completado: ${payload.total} registros · ${payload.anomalous} potencialmente anómalas.`,
      )
    } catch (exc) {
      setError(exc.message || 'No se pudo completar el análisis.')
      setStatus(`Error al analizar. No se pudo conectar con el backend (${getApiBase()}).`)
    } finally {
      setLoading(false)
    }
  }

  const previewColumns = preview.headers.slice(0, 8).map((header) => ({
    key: header,
    label: header,
  }))

  return (
    <section className="page">
      <div className="page-header">
        <h1>Cargar datos</h1>
        <p>
          Selecciona un CSV histórico o simulado y envíalo a FastAPI. Isolation Forest marcará
          comportamientos inusuales, no fraude.
        </p>
      </div>
      <div className="notice">{DATA_NOTICE}</div>
      <div
        className={`dropzone${dragging ? ' dragging' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          handleFile(event.dataTransfer.files[0])
        }}
      >
        <h2>Arrastra tu archivo CSV aquí</h2>
        <p className="muted" style={{ margin: '0.5rem 0 1rem' }}>
          o
        </p>
        <button type="button" className="btn btn-primary">
          Seleccionar archivo
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
      </div>
      <div className="card card-body">
        <div className="filters">
          <label className="field">
            <span>Contaminación Isolation Forest</span>
            <input
              type="number"
              min="0.01"
              max="0.25"
              step="0.01"
              value={contamination}
              onChange={(event) => setContamination(Number(event.target.value))}
            />
          </label>
          <div className="field" style={{ flex: '0 0 auto' }}>
            <span>&nbsp;</span>
            <button type="button" className="btn btn-primary" onClick={analyze} disabled={loading}>
              {loading ? 'Analizando…' : 'Analizar con Isolation Forest'}
            </button>
          </div>
          {source === 'model' ? (
            <div className="field" style={{ flex: '0 0 auto' }}>
              <span>&nbsp;</span>
              <button type="button" className="btn btn-ghost" onClick={restoreSimulated}>
                Volver a datos de demostración
              </button>
            </div>
          ) : null}
        </div>
        <div className="config-list" style={{ marginTop: '1rem' }}>
          <div className="config-row">
            <span>Nombre del archivo</span>
            <strong>{fileName || 'Ninguno'}</strong>
          </div>
          <div className="config-row">
            <span>Cantidad de registros (vista previa)</span>
            <strong>{preview.rows.length}</strong>
          </div>
          <div className="config-row">
            <span>Estado de carga</span>
            <strong>{status}</strong>
          </div>
          {analyzed ? (
            <div className="config-row">
              <span>Resultado del modelo</span>
              <strong>
                {analyzed.normal} normales · {analyzed.anomalous} potencialmente anómalas (
                {analyzed.anomalyRate}%)
                {analyzed.persisted ? ' · Guardado en Supabase' : ' · No se guardó en Supabase'}
              </strong>
            </div>
          ) : null}
        </div>
        {error ? (
          <p className="muted" style={{ marginTop: '0.8rem', color: '#9a4b12' }}>
            {error}
          </p>
        ) : null}
        <p className="muted" style={{ marginTop: '0.8rem' }}>
          Columnas reconocidas: id_transaccion, fecha, hora, monto, metodo_pago, categoria,
          cantidad_productos, caja (también equivalentes en inglés). El archivo se envía desde
          esta pantalla; no queda guardado en el servidor.
          {meta?.fileName ? ` · Último análisis: ${meta.fileName}` : ''}
        </p>
      </div>
      {previewColumns.length > 0 ? (
        <div>
          <h2 className="card-title" style={{ marginBottom: '0.7rem' }}>
            Vista previa del CSV
          </h2>
          <DataTable columns={previewColumns} rows={preview.rows} pageSize={6} />
        </div>
      ) : null}
      {analyzed ? (
        <div>
          <h2 className="card-title" style={{ marginBottom: '0.7rem' }}>
            Resultado de Isolation Forest
          </h2>
          <DataTable columns={resultColumns} rows={analyzed.transactions} pageSize={8} />
        </div>
      ) : null}
    </section>
  )
}

export default CargarDatosPage
