function ResultBadge({ result }) {
  const alert = result === 'Potencialmente anómala'
  return <span className={`badge ${alert ? 'badge-alert' : 'badge-normal'}`}>{result}</span>
}

export function StatusBadge({ status }) {
  const pending = status === 'Pendiente'
  return <span className={`badge ${pending ? 'badge-pending' : 'badge-done'}`}>{status}</span>
}

export default ResultBadge
