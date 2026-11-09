function StatCard({ label, value, alert = false, tone }) {
  const variant = alert ? 'alert' : tone || ''
  return (
    <article className={`card stat-card${variant ? ` ${variant}` : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  )
}

export default StatCard
