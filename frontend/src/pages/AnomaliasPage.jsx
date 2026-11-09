import { useMemo, useState } from 'react'
import DataTable from '../components/common/DataTable.jsx'
import { StatusBadge } from '../components/common/ResultBadge.jsx'
import TransactionDetailModal from '../components/anomalias/TransactionDetailModal.jsx'
import { DATA_NOTICE } from '../data/simulatedTransactions.js'
import { useAnalysis } from '../context/AnalysisContext.jsx'
import { formatDate, formatMoney, formatScore } from '../utils/formatters.js'

function AnomaliasPage() {
  const { rows, source, meta, updateReviewStatus } = useAnalysis()
  const [selectedId, setSelectedId] = useState(null)

  const anomalies = useMemo(
    () => rows.filter((row) => row.result === 'Potencialmente anómala'),
    [rows],
  )

  const selected = anomalies.find((row) => row.id === selectedId) || null

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'date', label: 'Fecha', render: (row) => formatDate(row.date) },
    { key: 'time', label: 'Hora' },
    { key: 'amount', label: 'Monto', render: (row) => formatMoney(row.amount) },
    { key: 'paymentMethod', label: 'Método de pago' },
    { key: 'category', label: 'Categoría' },
    { key: 'anomalyScore', label: 'Anomaly Score', render: (row) => formatScore(row.anomalyScore) },
    {
      key: 'reviewStatus',
      label: 'Estado de revisión',
      render: (row) => <StatusBadge status={row.reviewStatus} />,
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (row) => (
        <button type="button" className="btn btn-primary" onClick={() => setSelectedId(row.id)}>
          Ver detalle
        </button>
      ),
    },
  ]

  function toggleReview(id) {
    const current = rows.find((row) => row.id === id)
    if (!current) return
    updateReviewStatus(id, current.reviewStatus === 'Pendiente' ? 'Revisada' : 'Pendiente')
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>Anomalías</h1>
        <p>Casos señalados como comportamiento inusual. Requieren revisión, no son un veredicto de fraude.</p>
      </div>
      <div className="notice">{source === 'model' ? meta?.notice : DATA_NOTICE}</div>
      <DataTable columns={columns} rows={anomalies} pageSize={8} />
      <TransactionDetailModal
        transaction={selected}
        onClose={() => setSelectedId(null)}
        onToggleReview={toggleReview}
      />
    </section>
  )
}

export default AnomaliasPage
