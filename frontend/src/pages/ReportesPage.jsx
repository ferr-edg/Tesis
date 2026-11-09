import { useEffect, useMemo, useState } from 'react'
import StatCard from '../components/common/StatCard.jsx'
import TransactionsByDayChart from '../components/charts/TransactionsByDayChart.jsx'
import ResultComparisonChart from '../components/charts/ResultComparisonChart.jsx'
import PaymentMethodChart from '../components/charts/PaymentMethodChart.jsx'
import ScoreHistogramChart from '../components/charts/ScoreHistogramChart.jsx'
import { DATA_NOTICE, PAYMENT_METHODS, REPORT_PERIOD } from '../data/simulatedTransactions.js'
import { useAnalysis } from '../context/AnalysisContext.jsx'
import { formatNumber, formatPercent } from '../utils/formatters.js'
import { summarizeRows } from '../utils/charts.js'
import { downloadRowsCsv, reviewStats, scoreHistogram } from '../utils/export.js'

function ReportesPage() {
  const { rows, source, meta, charts } = useAnalysis()
  const [start, setStart] = useState(REPORT_PERIOD.start)
  const [end, setEnd] = useState(REPORT_PERIOD.end)
  const [method, setMethod] = useState('todos')

  useEffect(() => {
    if (source !== 'model' || rows.length === 0) return
    const dates = rows.map((row) => row.date).filter(Boolean).sort()
    if (dates.length) {
      setStart(dates[0])
      setEnd(dates[dates.length - 1])
    }
  }, [source, rows])

  const sample = useMemo(() => {
    return rows.filter((row) => {
      const inRange = row.date >= start && row.date <= end
      const matchesMethod = method === 'todos' || row.paymentMethod === method
      return inRange && matchesMethod
    })
  }, [rows, start, end, method])

  const filtered = summarizeRows(sample)
  const headline = source === 'model' ? summarizeRows(rows) : charts.stats
  const reviews = reviewStats(source === 'model' ? rows : sample)
  const histogram = scoreHistogram(source === 'model' ? rows : sample)

  return (
    <section className="page">
      <div className="page-header">
        <h1>Reportes</h1>
        <p>
          {source === 'model'
            ? `Resumen del archivo analizado (${meta?.fileName}). ${meta?.persisted ? 'Guardado en Supabase.' : 'Aún no persistido.'}`
            : 'Resumen del período. Los totales del encabezado son indicadores de demostración hasta cargar un CSV.'}
        </p>
      </div>
      <div className="notice">{source === 'model' ? meta?.notice : DATA_NOTICE}</div>
      <div className="card card-body">
        <div className="filters">
          <label className="field">
            <span>Fecha inicial</span>
            <input type="date" value={start} onChange={(event) => setStart(event.target.value)} />
          </label>
          <label className="field">
            <span>Fecha final</span>
            <input type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
          </label>
          <label className="field">
            <span>Método de pago</span>
            <select value={method} onChange={(event) => setMethod(event.target.value)}>
              <option value="todos">Todos</option>
              {PAYMENT_METHODS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <div className="field" style={{ flex: '0 0 auto' }}>
            <span>&nbsp;</span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                downloadRowsCsv(
                  sample,
                  `${(meta?.fileName || 'analisis').replace('.csv', '')}_reporte.csv`,
                )
              }
            >
              Exportar CSV
            </button>
          </div>
        </div>
      </div>
      <div className="grid-stats">
        <StatCard label="Total analizadas" value={formatNumber(headline.total)} />
        <StatCard label="Normales" value={formatNumber(headline.normal)} tone="ok" />
        <StatCard label="Potencialmente anómalas" value={formatNumber(headline.anomalous)} alert />
        <StatCard label="Porcentaje de anomalías" value={formatPercent(headline.anomalyRate)} />
      </div>
      <div className="grid-stats">
        <StatCard label="Anomalías pendientes de revisión" value={formatNumber(reviews.pending)} alert />
        <StatCard label="Anomalías ya revisadas" value={formatNumber(reviews.reviewed)} />
        <StatCard
          label="Persistencia"
          value={source === 'model' && meta?.persisted ? 'Supabase' : 'Local / demo'}
        />
        <StatCard label="Modelo" value="Isolation Forest" />
      </div>
      <div className="card card-body">
        <div className="card-title">Muestra filtrada</div>
        <p className="muted">
          Período {start} a {end}. Registros: {filtered.total}. Normales: {filtered.normal}.
          Potencialmente anómalas: {filtered.anomalous} ({formatPercent(filtered.anomalyRate)}).
          Estas cifras describen el lote; no afirman fraude.
        </p>
      </div>
      <div className="grid-charts-3">
        <TransactionsByDayChart series={charts.byDay} />
        <ResultComparisonChart results={charts.results} />
        <PaymentMethodChart payments={charts.payments} />
      </div>
      <ScoreHistogramChart histogram={histogram} />
    </section>
  )
}

export default ReportesPage
