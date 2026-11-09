import { Bar } from 'react-chartjs-2'
import { chartOptions } from './chartSetup.js'

function ResultComparisonChart({ results }) {
  const data = {
    labels: ['Normales', 'Potencialmente anómalas'],
    datasets: [
      {
        label: 'Cantidad',
        data: [results.normal, results.anomalous],
        backgroundColor: ['#0f766e', '#b45309'],
        borderRadius: 6,
        barPercentage: 0.55,
      },
    ],
  }

  const options = {
    ...chartOptions,
    plugins: { ...chartOptions.plugins, legend: { display: false } },
  }

  return (
    <div className="card card-body">
      <div className="card-title">Comparación de resultados</div>
      <div className="chart-box">
        <Bar data={data} options={options} />
      </div>
    </div>
  )
}

export default ResultComparisonChart
