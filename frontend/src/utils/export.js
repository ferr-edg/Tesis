export function scoreHistogram(rows) {
  const labels = ['0.00-0.20', '0.20-0.40', '0.40-0.60', '0.60-0.80', '0.80-1.00']
  const values = [0, 0, 0, 0, 0]
  rows.forEach((row) => {
    const score = Number(row.anomalyScore)
    const index = Math.min(4, Math.max(0, Math.floor(score * 5)))
    values[index] += 1
  })
  return { labels, values }
}

export function reviewStats(rows) {
  const anomalies = rows.filter((row) => row.result === 'Potencialmente anómala')
  return {
    pending: anomalies.filter((row) => row.reviewStatus === 'Pendiente').length,
    reviewed: anomalies.filter((row) => row.reviewStatus === 'Revisada').length,
    anomalous: anomalies.length,
  }
}

export function downloadRowsCsv(rows, fileName = 'analisis_resultado.csv') {
  const headers = [
    'id',
    'fecha',
    'hora',
    'monto',
    'metodo_pago',
    'categoria',
    'cantidad_productos',
    'caja',
    'resultado',
    'anomaly_score',
    'estado_revision',
  ]
  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      [
        row.id,
        row.date,
        row.time,
        Number(row.amount).toFixed(2),
        row.paymentMethod,
        row.category,
        row.productQuantity,
        row.cashRegister,
        row.result,
        Number(row.anomalyScore).toFixed(4),
        row.reviewStatus,
      ]
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(','),
    ),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
