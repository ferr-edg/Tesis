import { formatDate, formatMoney, formatScore } from '../../utils/formatters.js'
import ResultBadge, { StatusBadge } from '../common/ResultBadge.jsx'

function TransactionDetailModal({ transaction, onClose, onToggleReview, onRequestChange }) {
  if (!transaction) return null

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-labelledby="detalle-titulo"
        onClick={(event) => event.stopPropagation()}
      >
        <header>
          <h2 id="detalle-titulo">Detalle de transacción {transaction.id}</h2>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cerrar
          </button>
        </header>
        <div className="detail-grid">
          <div>
            <span>Fecha</span>
            <p>{formatDate(transaction.date)}</p>
          </div>
          <div>
            <span>Hora</span>
            <p>{transaction.time}</p>
          </div>
          <div>
            <span>Monto</span>
            <p>{formatMoney(transaction.amount)}</p>
          </div>
          <div>
            <span>Método de pago</span>
            <p>{transaction.paymentMethod}</p>
          </div>
          <div>
            <span>Categoría</span>
            <p>{transaction.category}</p>
          </div>
          <div>
            <span>Cantidad de productos</span>
            <p>{transaction.productQuantity}</p>
          </div>
          <div>
            <span>Caja</span>
            <p>{transaction.cashRegister}</p>
          </div>
          <div>
            <span>Anomaly score</span>
            <p>{formatScore(transaction.anomalyScore)}</p>
          </div>
          <div>
            <span>Resultado del modelo</span>
            <p>
              <ResultBadge result={transaction.result} />
            </p>
          </div>
          <div>
            <span>Estado de revisión</span>
            <p>
              <StatusBadge status={transaction.reviewStatus} />
            </p>
          </div>
        </div>
        <div className="card-body" style={{ paddingTop: 0 }}>
          <p className="muted">
            El puntaje indica un posible comportamiento inusual respecto del patrón habitual.
            No constituye una afirmación de fraude. Un responsable debe revisar el caso.
          </p>
        </div>
        <footer>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Volver
          </button>
          {onRequestChange ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onRequestChange(transaction)}
            >
              Solicitar cambio
            </button>
          ) : null}
          <button type="button" className="btn btn-primary" onClick={() => onToggleReview(transaction.id)}>
            {transaction.reviewStatus === 'Pendiente' ? 'Marcar como revisada' : 'Marcar como pendiente'}
          </button>
        </footer>
      </div>
    </div>
  )
}

export default TransactionDetailModal
