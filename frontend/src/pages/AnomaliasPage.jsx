import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DataTable from '../components/common/DataTable.jsx'
import { StatusBadge } from '../components/common/ResultBadge.jsx'
import TransactionDetailModal from '../components/anomalias/TransactionDetailModal.jsx'
import RequestChangeModal from '../components/transacciones/RequestChangeModal.jsx'
import { DATA_NOTICE } from '../data/simulatedTransactions.js'
import { useAnalysis } from '../context/AnalysisContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { formatDate, formatMoney, formatScore } from '../utils/formatters.js'

function AnomaliasPage() {
  const { isAdmin } = useAuth()
  const { rows, source, meta, updateReviewStatus, submitChangeRequest } = useAnalysis()
  const [selectedId, setSelectedId] = useState(null)
  const [editingRow, setEditingRow] = useState(null)
  const [alertMessage, setAlertMessage] = useState('')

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
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button type="button" className="btn btn-primary" onClick={() => setSelectedId(row.id)}>
            Ver detalle
          </button>
          {!isAdmin ? (
            <button type="button" className="btn btn-ghost" onClick={() => setEditingRow(row)}>
              Solicitar cambio
            </button>
          ) : null}
        </div>
      ),
    },
  ]

  function toggleReview(id) {
    const current = rows.find((row) => row.id === id)
    if (!current) return
    updateReviewStatus(id, current.reviewStatus === 'Pendiente' ? 'Revisada' : 'Pendiente')
  }

  async function handleRequestSubmit(payload) {
    const created = await submitChangeRequest(payload)
    setAlertMessage(
      `Solicitud enviada para ${created.transactionId}. Se generó una alerta para el administrador.`,
    )
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>Anomalías</h1>
        <p>Casos señalados como comportamiento inusual. Requieren revisión, no son un veredicto de fraude.</p>
      </div>
      <div className="notice">{source === 'model' ? meta?.notice : DATA_NOTICE}</div>
      {alertMessage ? (
        <div className="notice alert-notice">
          {alertMessage} <Link to="/solicitudes">Ver solicitudes</Link>
        </div>
      ) : null}
      <DataTable columns={columns} rows={anomalies} pageSize={8} />
      <TransactionDetailModal
        transaction={selected}
        onClose={() => setSelectedId(null)}
        onToggleReview={toggleReview}
        onRequestChange={
          !isAdmin
            ? (tx) => {
                setSelectedId(null)
                setEditingRow(tx)
              }
            : null
        }
      />
      {editingRow ? (
        <RequestChangeModal
          key={editingRow.id}
          transaction={editingRow}
          onClose={() => setEditingRow(null)}
          onSubmit={handleRequestSubmit}
        />
      ) : null}
    </section>
  )
}

export default AnomaliasPage
