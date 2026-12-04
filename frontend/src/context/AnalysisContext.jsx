import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import {
  createChangeRequest,
  fetchChangeRequests,
  fetchLatestAnalysis,
  resolveChangeRequest as resolveChangeRequestApi,
  updateTransactionReview,
} from '../services/api.js'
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
  const [changeRequests, setChangeRequests] = useState([])

  const summary = useMemo(() => summarizeRows(rows), [rows])
  const charts = useMemo(() => buildChartsFromRows(rows), [rows])
  const pendingAlertsCount = useMemo(
    () => changeRequests.filter((item) => item.status === 'Pendiente').length,
    [changeRequests],
  )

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

  const refreshChangeRequests = useCallback(async () => {
    try {
      const items = await fetchChangeRequests()
      setChangeRequests(Array.isArray(items) ? items : [])
    } catch {
      // Silenciar error si el backend aún no está disponible
    }
  }, [])

  async function submitChangeRequest({ transactionId, reason, proposedChanges }) {
    const created = await createChangeRequest({
      transactionId,
      requestedBy: user?.id || null,
      requestedByName: user?.name || 'Trabajador',
      reason,
      proposedChanges,
    })
    setChangeRequests((current) => [created, ...current])
    return created
  }

  async function resolveChangeRequest(requestId, { decision, adminComment }) {
    const updated = await resolveChangeRequestApi(requestId, {
      decision,
      reviewedBy: user?.id || null,
      reviewedByName: user?.name || 'Administrador',
      reviewerRole: user?.role || 'trabajador',
      adminComment: adminComment || null,
    })
    setChangeRequests((current) =>
      current.map((item) => (item.id === requestId ? updated : item)),
    )
    if (decision === 'Aprobada') {
      setRows((current) =>
        current.map((row) => {
          if (row.id !== updated.transactionId) return row
          const next = { ...row, ...updated.proposedChanges }
          if (updated.proposedChanges?.result === 'Potencialmente anómala') {
            next.reviewStatus = 'Pendiente'
          }
          return next
        }),
      )
      fetchLatestAnalysis()
        .then((payload) => {
          if (payload?.transactions?.length) applyAnalysis(payload)
        })
        .catch(() => {})
    }
    return updated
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

    fetchChangeRequests()
      .then((items) => {
        if (!active) return
        setChangeRequests(Array.isArray(items) ? items : [])
      })
      .catch(() => {})

    const timer = setInterval(() => {
      fetchChangeRequests()
        .then((items) => {
          if (active && Array.isArray(items)) setChangeRequests(items)
        })
        .catch(() => {})
    }, 30000)

    return () => {
      active = false
      clearInterval(timer)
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
        changeRequests,
        pendingAlertsCount,
        applyAnalysis,
        updateReviewStatus,
        clearAnalysis,
        refreshChangeRequests,
        submitChangeRequest,
        resolveChangeRequest,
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
