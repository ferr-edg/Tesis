import { Doughnut } from 'react-chartjs-2'
import { chartOptions } from './chartSetup.js'

function PaymentMethodChart({ payments }) {
  const labels = Object.keys(payments)
  const data = {
    labels,
    datasets: [
      {
        data: labels.map((label) => payments[label]),
        backgroundColor: ['#155e57', '#1f7a72', '#5b9a94', '#b7d4d0', '#94a3b8'],
        borderWidth: 0,
      },
    ],
  }

  return (
    <div className="card card-body">
      <div className="card-title">Distribución por método de pago</div>
      <div className="chart-box">
        <Doughnut
          data={data}
          options={{
            ...chartOptions,
            scales: {},
            cutout: '62%',
          }}
        />
      </div>
    </div>
  )
}

export default PaymentMethodChart
