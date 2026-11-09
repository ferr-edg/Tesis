export function formatDate(isoDate) {
  if (!isoDate) return '—'
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

export function formatMoney(amount) {
  const value = Number(amount)
  if (Number.isNaN(value)) return '—'
  return `S/ ${value.toFixed(2)}`
}

export function formatPercent(value) {
  return `${Number(value).toFixed(2)}%`
}

export function formatScore(score) {
  return Number(score).toFixed(2)
}

export function formatNumber(value) {
  return Number(value).toLocaleString('es-PE')
}

export function isAnomalous(result) {
  return result === 'Potencialmente anómala'
}
