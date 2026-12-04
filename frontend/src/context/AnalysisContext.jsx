import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { fetchLatestAnalysis, updateTransactionReview } from '../services/api.js'
import { buildChartsFromRows, summarizeRows } from '../utils/charts.js'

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
  const [rows, setRows] = useState([])
  const [source, setSource] = useState('empty')
  const [meta, setMeta] = useState(null)

  const summary = useMemo(() => summarizeRows(rows), [rows])
  const charts = useMemo(() => buildChartsFromRows(rows), [rows])

  function applyAnalysis(payload) {
    setRows(payload.transactions)
    setSource('model')
    setMeta(metaFromPayload(payload))
  }

  function clearAnalysis() {
    setRows([])
    setSource('empty')
    setMeta(null)
  }

  function updateReviewStatus(id, reviewStatus) {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, reviewStatus } : row)))
    updateTransactionReview(id, reviewStatus, user?.id).catch(() => {})
  }

  useEffect(() => {
    if (!user) return
    let active = true
    fetchLatestAnalysis()
      .then((payload) => {
        if (!active) return
        if (payload?.transactions?.length) {
          applyAnalysis(payload)
        } else {
          clearAnalysis()
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [user])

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
        clearAnalysis,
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
