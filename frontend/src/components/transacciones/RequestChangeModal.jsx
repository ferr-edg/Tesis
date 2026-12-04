import { useState } from 'react'
import { PAYMENT_METHODS, RESULT_OPTIONS } from '../../data/simulatedTransactions.js'
import { formatDate, formatScore } from '../../utils/formatters.js'

function RequestChangeModal({ transaction, onClose, onSubmit }) {
  const [result, setResult] = useState(
    transaction?.result === 'Normal' ? 'Potencialmente anómala' : transaction?.result || 'Normal',
  )
  const [amount, setAmount] = useState(String(transaction?.amount ?? ''))
  const [paymentMethod, setPaymentMethod] = useState(transaction?.paymentMethod || 'Efectivo')
  const [category, setCategory] = useState(transaction?.category || '')
  const [productQuantity, setProductQuantity] = useState(String(transaction?.productQuantity ?? 1))
  const [cashRegister, setCashRegister] = useState(transaction?.cashRegister || '')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  if (!transaction) return null

  const methods = PAYMENT_METHODS.includes(transaction.paymentMethod)
    ? PAYMENT_METHODS
    : [transaction.paymentMethod, ...PAYMENT_METHODS]

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const proposedChanges = {}
    const parsedAmount = Number(amount)
    const parsedQty = Number(productQuantity)

    if (result !== transaction.result) proposedChanges.result = result
    if (Number.isFinite(parsedAmount) && parsedAmount !== Number(transaction.amount)) {
      proposedChanges.amount = parsedAmount
    }
    if (paymentMethod.trim() !== transaction.paymentMethod) {
      proposedChanges.paymentMethod = paymentMethod.trim()
    }
    if (category.trim() !== transaction.category) {
      proposedChanges.category = category.trim()
    }
    if (Number.isInteger(parsedQty) && parsedQty !== Number(transaction.productQuantity)) {
      proposedChanges.productQuantity = parsedQty
    }
    if (cashRegister.trim() !== transaction.cashRegister) {
      proposedChanges.cashRegister = cashRegister.trim()
    }

    if (Object.keys(proposedChanges).length === 0) {
      setError('Cambia al menos un valor o la clasificación antes de enviar la solicitud.')
      return
    }
    if (reason.trim().length < 4) {
      setError('Explica brevemente qué observaste de inusual (mínimo 4 caracteres).')
      return
    }

    setSaving(true)
    try {
      await onSubmit({
        transactionId: transaction.id,
        reason: reason.trim(),
        proposedChanges,
      })
      onClose()
    } catch (exc) {
      setError(exc.message || 'No se pudo enviar la solicitud.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal request-modal"
        role="dialog"
        aria-labelledby="request-change-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header>
          <h2 id="request-change-title">Solicitar cambio — {transaction.id}</h2>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cerrar
          </button>
        </header>
        <form onSubmit={handleSubmit}>
          <div className="request-modal-body">
            <p className="muted">
              Fecha {formatDate(transaction.date)} · {transaction.time} · Score actual{' '}
              {formatScore(transaction.anomalyScore)}. Si notas algo inusual que el modelo no
              captó, propón el cambio para enviar una alerta al administrador.
            </p>
            <div className="request-form-grid">
              <label className="field">
                <span>Resultado propuesto</span>
                <select value={result} onChange={(event) => setResult(event.target.value)}>
                  {RESULT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Monto (S/)</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Método de pago</span>
                <select
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                >
                  {methods.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Categoría</span>
                <input
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Cantidad de productos</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={productQuantity}
                  onChange={(event) => setProductQuantity(event.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Caja</span>
                <input
                  value={cashRegister}
                  onChange={(event) => setCashRegister(event.target.value)}
                  required
                />
              </label>
            </div>
            <label className="field">
              <span>Motivo / Observación para el administrador</span>
              <textarea
                rows="3"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Ej. El monto no coincide con el ticket o el horario corresponde a cierre fuera de turno."
                required
              />
            </label>
            {error ? <p className="login-error">{error}</p> : null}
          </div>
          <footer>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enviando alerta…' : 'Enviar solicitud al administrador'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}

export default RequestChangeModal
