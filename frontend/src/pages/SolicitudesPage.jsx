import { useMemo, useState } from 'react'
import { useAnalysis } from '../context/AnalysisContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { formatMoney } from '../utils/formatters.js'

const FIELD_LABELS = {
  result: 'Resultado',
  amount: 'Monto',
  paymentMethod: 'Método de pago',
  category: 'Categoría',
  productQuantity: 'Cantidad de productos',
  cashRegister: 'Caja',
}

function formatValue(key, value) {
  if (key === 'amount') return formatMoney(value)
  return String(value ?? '—')
}

function RequestStatusBadge({ status }) {
  if (status === 'Aprobada') return <span className="badge badge-done">Aprobada</span>
  if (status === 'Rechazada') return <span className="badge badge-alert">Rechazada</span>
  return <span className="badge badge-pending">Pendiente</span>
}

function SolicitudesPage() {
  const { isAdmin } = useAuth()
  const { changeRequests, pendingAlertsCount, resolveChangeRequest, refreshChangeRequests } =
    useAnalysis()
  const [filter, setFilter] = useState(isAdmin ? 'Pendiente' : 'Todas')
  const [comments, setComments] = useState({})
  const [busyId, setBusyId] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')

  const visibleRequests = useMemo(() => {
    if (filter === 'Todas') return changeRequests
    return changeRequests.filter((item) => item.status === filter)
  }, [changeRequests, filter])

  async function handleDecision(requestId, decision) {
    setError('')
    setFeedback('')
    setBusyId(requestId)
    try {
      const updated = await resolveChangeRequest(requestId, {
        decision,
        adminComment: comments[requestId] || '',
      })
      setFeedback(
        decision === 'Aprobada'
          ? `Cambio aprobado y aplicado a la transacción ${updated.transactionId}.`
          : `Solicitud para la transacción ${updated.transactionId} rechazada.`,
      )
    } catch (exc) {
      setError(exc.message || 'No se pudo procesar la solicitud.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>{isAdmin ? 'Alertas y solicitudes de cambio' : 'Mis solicitudes de cambio'}</h1>
        <p>
          {isAdmin
            ? 'Revisa las observaciones enviadas por el trabajador sobre datos inusuales y aprueba o rechaza los cambios.'
            : 'Estado de las solicitudes enviadas al administrador cuando detectaste datos inusuales.'}
        </p>
      </div>

      {isAdmin && pendingAlertsCount > 0 ? (
        <div className="notice alert-notice">
          Tienes <strong>{pendingAlertsCount}</strong>{' '}
          {pendingAlertsCount === 1
            ? 'solicitud pendiente de revisión enviada por el trabajador.'
            : 'solicitudes pendientes de revisión enviadas por el trabajador.'}
        </div>
      ) : null}

      {feedback ? <div className="notice">{feedback}</div> : null}
      {error ? (
        <div className="notice alert-notice" role="alert">
          {error}
        </div>
      ) : null}

      <div className="card card-body">
        <div className="filters" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {['Pendiente', 'Aprobada', 'Rechazada', 'Todas'].map((statusOption) => (
              <button
                key={statusOption}
                type="button"
                className={`btn ${filter === statusOption ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setFilter(statusOption)}
              >
                {statusOption}
                {statusOption === 'Pendiente' && pendingAlertsCount > 0
                  ? ` (${pendingAlertsCount})`
                  : ''}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-ghost" onClick={refreshChangeRequests}>
            Actualizar
          </button>
        </div>
      </div>

      {visibleRequests.length === 0 ? (
        <div className="card card-body">
          <p className="muted">No hay solicitudes en esta categoría.</p>
        </div>
      ) : (
        <div className="request-list">
          {visibleRequests.map((req) => {
            const changedEntries = Object.entries(req.proposedChanges || {})
            return (
              <article key={req.id} className="card card-body request-card">
                <div className="request-head">
                  <div>
                    <strong>Transacción {req.transactionId}</strong>
                    <span className="muted">
                      {' '}
                      · Solicitado por {req.requestedByName} ·{' '}
                      {new Date(req.createdAt).toLocaleString('es-PE')}
                    </span>
                  </div>
                  <RequestStatusBadge status={req.status} />
                </div>

                <p className="request-reason">
                  <strong>Motivo reportado:</strong> {req.reason}
                </p>

                <div className="diff-list">
                  {changedEntries.map(([key, nextValue]) => (
                    <div key={key} className="diff-item">
                      <span>{FIELD_LABELS[key] || key}</span>
                      <div>
                        <del>{formatValue(key, req.currentData?.[key])}</del>
                        <strong> → {formatValue(key, nextValue)}</strong>
                      </div>
                    </div>
                  ))}
                </div>

                {isAdmin && req.status === 'Pendiente' ? (
                  <div className="request-actions">
                    <label className="field" style={{ flex: 1 }}>
                      <span>Comentario del administrador (opcional)</span>
                      <input
                        value={comments[req.id] || ''}
                        onChange={(event) =>
                          setComments((prev) => ({ ...prev, [req.id]: event.target.value }))
                        }
                        placeholder="Ej. Verificado con boleta de caja"
                      />
                    </label>
                    <div className="request-buttons">
                      <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={busyId === req.id}
                        onClick={() => handleDecision(req.id, 'Rechazada')}
                      >
                        Rechazar
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={busyId === req.id}
                        onClick={() => handleDecision(req.id, 'Aprobada')}
                      >
                        {busyId === req.id ? 'Aplicando…' : 'Aprobar cambio'}
                      </button>
                    </div>
                  </div>
                ) : req.reviewedByName ? (
                  <p className="muted" style={{ marginTop: '0.65rem' }}>
                    Resuelto por {req.reviewedByName}
                    {req.adminComment ? ` · Nota: ${req.adminComment}` : ''}
                  </p>
                ) : null}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default SolicitudesPage
