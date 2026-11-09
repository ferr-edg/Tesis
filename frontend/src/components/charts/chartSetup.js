import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
)

export const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        boxWidth: 12,
        font: { size: 12, family: 'Plus Jakarta Sans' },
        color: '#64748b',
      },
    },
  },
  scales: {
    x: {
      ticks: { color: '#64748b', font: { family: 'Plus Jakarta Sans' } },
      grid: { color: '#eef2f6' },
    },
    y: {
      ticks: { color: '#64748b', font: { family: 'Plus Jakarta Sans' } },
      grid: { color: '#eef2f6' },
    },
  },
}
