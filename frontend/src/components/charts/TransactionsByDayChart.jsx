import { Line } from 'react-chartjs-2'
import { chartOptions } from './chartSetup.js'

function TransactionsByDayChart({ series }) {
  const data = {
    labels: series.map((item) => item.date),
    datasets: [
      {
        label: 'Transacciones',
        data: series.map((item) => item.total),
        borderColor: '#1f7a72',
        backgroundColor: 'rgba(31, 122, 114, 0.14)',
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      },
    ],
  }

  return (
    <div className="card card-body">
      <div className="card-title">Cantidad de transacciones por día</div>
      <div className="chart-box">
        <Line data={data} options={chartOptions} />
      </div>
    </div>
  )
}

export default TransactionsByDayChart
