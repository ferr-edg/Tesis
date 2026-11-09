import {
  DASHBOARD_STATS,
  PAYMENT_METHOD_DISTRIBUTION,
  RESULT_COMPARISON,
  TRANSACTIONS_BY_DAY,
} from '../data/simulatedTransactions.js'

export function summarizeRows(rows) {
  const total = rows.length
  const anomalous = rows.filter((row) => row.result === 'Potencialmente anómala').length
  const normal = total - anomalous
  const anomalyRate = total === 0 ? 0 : (anomalous / total) * 100
  return { total, normal, anomalous, anomalyRate }
}

export function buildDemoCharts() {
  return {
    byDay: TRANSACTIONS_BY_DAY,
    results: RESULT_COMPARISON,
    payments: PAYMENT_METHOD_DISTRIBUTION,
    stats: DASHBOARD_STATS,
  }
}

export function buildChartsFromRows(rows) {
  const byDayMap = new Map()
  const payments = { Efectivo: 0, Tarjeta: 0, Yape: 0, Plin: 0 }
  let anomalous = 0

  rows.forEach((row) => {
    const label = row.date?.slice(5).replace('-', '/') || row.date
    byDayMap.set(label, (byDayMap.get(label) || 0) + 1)
    if (Object.prototype.hasOwnProperty.call(payments, row.paymentMethod)) {
      payments[row.paymentMethod] += 1
    } else {
      payments[row.paymentMethod] = (payments[row.paymentMethod] || 0) + 1
    }
    if (row.result === 'Potencialmente anómala') anomalous += 1
  })

  const byDay = [...byDayMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, total]) => ({ date, total }))

  return {
    byDay,
    results: { normal: rows.length - anomalous, anomalous },
    payments,
    stats: summarizeRows(rows),
  }
}
