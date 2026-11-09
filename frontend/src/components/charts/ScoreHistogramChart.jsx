import { Bar } from 'react-chartjs-2'
import { chartOptions } from './chartSetup.js'

function ScoreHistogramChart({ histogram }) {
  const data = {
    labels: histogram.labels,
    datasets: [
      {
        label: 'Transacciones',
        data: histogram.values,
        backgroundColor: '#1f7a72',
        borderRadius: 6,
      },
    ],
  }
  const options = {
    ...chartOptions,
    plugins: { ...chartOptions.plugins, legend: { display: false } },
  }

  return (
    <div className="card card-body">
      <div className="card-title">Distribución del anomaly score</div>
      <div className="chart-box">
        <Bar data={data} options={options} />
      </div>
    </div>
  )
}

export default ScoreHistogramChart
