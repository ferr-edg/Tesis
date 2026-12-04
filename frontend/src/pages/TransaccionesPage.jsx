import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DataTable from '../components/common/DataTable.jsx'
import ResultBadge from '../components/common/ResultBadge.jsx'
import RequestChangeModal from '../components/transacciones/RequestChangeModal.jsx'
import { DATA_NOTICE, PAYMENT_METHODS, RESULT_OPTIONS } from '../data/simulatedTransactions.js'
import { useAnalysis } from '../context/AnalysisContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { formatDate, formatMoney, formatScore } from '../utils/formatters.js'

function TransaccionesPage() {
  const { isAdmin } = useAuth()
  const { rows, source, meta, submitChangeRequest } = useAnalysis()
  const [query, setQuery] = useState('')
  const [result, setResult] = useState('todos')
  const [method, setMethod] = useState('todos')
  const [editingRow, setEditingRow] = useState(null)
  const [alertMessage, setAlertMessage] = useState('')

  const columns = useMemo(() => {
    const base = [
      { key: 'id', label: 'ID de transacción' },
      { key: 'date', label: 'Fecha', render: (row) => formatDate(row.date) },
      { key: 'time', label: 'Hora' },
      { key: 'amount', label: 'Monto', render: (row) => formatMoney(row.amount) },
      { key: 'paymentMethod', label: 'Método de pago' },
      { key: 'category', label: 'Categoría' },
      { key: 'productQuantity', label: 'Cantidad de productos' },
      { key: 'cashRegister', label: 'Caja' },
      { key: 'result', label: 'Resultado', render: (row) => <ResultBadge result={row.result} /> },
      { key: 'anomalyScore', label: 'Anomaly Score', render: (row) => formatScore(row.anomalyScore) },
    ]
    if (!isAdmin) {
      base.push({
        key: 'actions',
        label: 'Revisión',
        render: (row) => (
          <button type="button" className="btn btn-ghost" onClick={() => setEditingRow(row)}>
            Solicitar cambio
          </button>
        ),
      })
    }
    return base
  }, [isAdmin])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return rows.filter((row) => {
      const matchesQuery =
        !term ||
        row.id.toLowerCase().includes(term) ||
        row.category.toLowerCase().includes(term) ||
        row.cashRegister.toLowerCase().includes(term)
      const matchesResult = result === 'todos' || row.result === result
      const matchesMethod = method === 'todos' || row.paymentMethod === method
      return matchesQuery && matchesResult && matchesMethod
    })
  }, [rows, query, result, method])

  async function handleRequestSubmit(payload) {
    const created = await submitChangeRequest(payload)
    setAlertMessage(
      `Solicitud enviada para ${created.transactionId}. Se generó una alerta para el administrador.`,
    )
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>Transacciones</h1>
        <p>Consulta de transacciones analizadas de pagos presenciales.</p>
      </div>
      <div className="notice">{source === 'model' ? meta?.notice : DATA_NOTICE}</div>
      {alertMessage ? (
        <div className="notice alert-notice">
          {alertMessage} <Link to="/solicitudes">Ver solicitudes</Link>
        </div>
      ) : null}
      <div className="card card-body">
        <div className="filters">
          <label className="field">
            <span>Buscador</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ID, categoría o caja"
            />
          </label>
          <label className="field">
            <span>Resultado</span>
            <select value={result} onChange={(event) => setResult(event.target.value)}>
              <option value="todos">Todos</option>
              {RESULT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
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
        </div>
      </div>
      <DataTable columns={columns} rows={filtered} pageSize={10} />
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

export default TransaccionesPage
