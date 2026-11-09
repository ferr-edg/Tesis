import StatCard from '../components/common/StatCard.jsx'
import DataTable from '../components/common/DataTable.jsx'
import ResultBadge from '../components/common/ResultBadge.jsx'
import TransactionsByDayChart from '../components/charts/TransactionsByDayChart.jsx'
import ResultComparisonChart from '../components/charts/ResultComparisonChart.jsx'
import PaymentMethodChart from '../components/charts/PaymentMethodChart.jsx'
import { DATA_NOTICE } from '../data/simulatedTransactions.js'
import { useAnalysis } from '../context/AnalysisContext.jsx'
import { formatDate, formatMoney, formatNumber, formatPercent, formatScore } from '../utils/formatters.js'

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'date', label: 'Fecha', render: (row) => formatDate(row.date) },
  { key: 'time', label: 'Hora' },
  { key: 'amount', label: 'Monto', render: (row) => formatMoney(row.amount) },
  { key: 'paymentMethod', label: 'Método de pago' },
  { key: 'category', label: 'Categoría' },
  { key: 'result', label: 'Resultado', render: (row) => <ResultBadge result={row.result} /> },
  { key: 'anomalyScore', label: 'Anomaly Score', render: (row) => formatScore(row.anomalyScore) },
]

function DashboardPage() {
  const { rows, source, meta, charts } = useAnalysis()
  const stats = charts.stats
  const latest = [...rows]
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
    .slice(0, 8)

  return (
    <section className="page">
      <div className="page-header">
        <h1>Resumen de análisis</h1>
        <p>Indicadores del prototipo para apoyar la revisión de transacciones presenciales.</p>
      </div>
      <div className="notice">
        {source === 'model'
          ? `Análisis Isolation Forest sobre ${meta?.fileName || 'CSV'}${meta?.persisted ? ' (guardado en Supabase)' : ''}. ${meta?.notice || ''}`
          : DATA_NOTICE}
      </div>
      <div className="grid-stats">
        <StatCard label="Total de transacciones" value={formatNumber(stats.total)} />
        <StatCard label="Transacciones normales" value={formatNumber(stats.normal)} tone="ok" />
        <StatCard label="Potencialmente anómalas" value={formatNumber(stats.anomalous)} alert />
        <StatCard label="Porcentaje de anomalías" value={formatPercent(stats.anomalyRate)} />
      </div>
      <div className="grid-charts-3">
        <TransactionsByDayChart series={charts.byDay} />
        <ResultComparisonChart results={charts.results} />
        <PaymentMethodChart payments={charts.payments} />
      </div>
      <div>
        <h2 className="card-title" style={{ marginBottom: '0.7rem' }}>
          Últimas transacciones detectadas
        </h2>
        <DataTable columns={columns} rows={latest} pageSize={8} />
      </div>
    </section>
  )
}

export default DashboardPage
