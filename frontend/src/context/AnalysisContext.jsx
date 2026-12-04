import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { simulatedTransactions } from '../data/simulatedTransactions.js'
import { useAuth } from './AuthContext.jsx'
import { fetchLatestAnalysis, updateTransactionReview } from '../services/api.js'
import { buildChartsFromRows, buildDemoCharts, summarizeRows } from '../utils/charts.js'

const AnalysisContext = createContext(null)

function metaFromPayload(payload) {
  return {
    fileName: payload.fileName,
    contamination: payload.contamination,
    model: payload.model,
    notice: payload.notice,
    featuresUsed: payload.featuresUsed,
    total: payload.total,
    normal: payload.normal,
    anomalous: payload.anomalous,
    anomalyRate: payload.anomalyRate,
    persisted: Boolean(payload.persisted),
  }
}

export function AnalysisProvider({ children }) {
  const { user } = useAuth()
  const [rows, setRows] = useState(simulatedTransactions)
  const [source, setSource] = useState('simulated')
  const [meta, setMeta] = useState(null)

  const summary = useMemo(() => summarizeRows(rows), [rows])
  const charts = useMemo(
    () => (source === 'model' ? buildChartsFromRows(rows) : buildDemoCharts()),
    [rows, source],
  )

  function applyAnalysis(payload) {
    setRows(payload.transactions)
    setSource('model')
    setMeta(metaFromPayload(payload))
  }

  function updateReviewStatus(id, reviewStatus) {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, reviewStatus } : row)))
    updateTransactionReview(id, reviewStatus, user?.id).catch(() => {})
  }

  function restoreSimulated() {
    setRows(simulatedTransactions)
    setSource('simulated')
    setMeta(null)
  }

  useEffect(() => {
    fetchLatestAnalysis()
      .then((payload) => {
        if (payload?.transactions?.length) {
          applyAnalysis(payload)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <AnalysisContext.Provider
      value={{
        rows,
        source,
        meta,
        summary,
        charts,
        applyAnalysis,
        updateReviewStatus,
        restoreSimulated,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  )
}

export function useAnalysis() {
  const value = useContext(AnalysisContext)
  if (!value) {
    throw new Error('useAnalysis debe usarse dentro de AnalysisProvider')
  }
  return value
}
