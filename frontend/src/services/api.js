const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').trim().replace(/\/+$/, '')

export function getApiBase() {
  return API_BASE
}

async function readError(response) {
  try {
    const payload = await response.json()
    if (typeof payload.detail === 'string') return payload.detail
    if (Array.isArray(payload.detail)) {
      return payload.detail.map((item) => item.msg || item).join(' ')
    }
    return payload.message || 'Error en el servidor'
  } catch {
    return 'Error en el servidor'
  }
}

export async function fetchHealth() {
  const response = await fetch(`${API_BASE}/health`)
  if (!response.ok) {
    throw new Error('No se pudo consultar el estado del backend')
  }
  return response.json()
}

export async function loginUser(username, password) {
  const response = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!response.ok) {
    throw new Error(await readError(response))
  }
  return response.json()
}

export async function uploadTransactionsCsv(file, contamination = 0.05, uploadedBy = null) {
  const body = new FormData()
  body.append('file', file)
  body.append('contamination', String(contamination))
  if (uploadedBy) {
    body.append('uploaded_by', uploadedBy)
  }

  const response = await fetch(`${API_BASE}/api/analysis/upload`, {
    method: 'POST',
    body,
  })

  if (!response.ok) {
    throw new Error(await readError(response))
  }

  return response.json()
}

export async function fetchLatestAnalysis() {
  const response = await fetch(`${API_BASE}/api/analysis/latest`)
  if (response.status === 404) {
    return null
  }
  if (!response.ok) {
    throw new Error(await readError(response))
  }
  return response.json()
}

export async function updateTransactionReview(transactionId, reviewStatus, reviewedBy = null) {
  const payload = { reviewStatus }
  if (reviewedBy) {
    payload.reviewedBy = reviewedBy
  }
  const response = await fetch(
    `${API_BASE}/api/analysis/transactions/${encodeURIComponent(transactionId)}/review`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  )
  if (!response.ok) {
    throw new Error(await readError(response))
  }
  return response.json()
}

export async function fetchChangeRequests(status = null) {
  const query = status ? `?status=${encodeURIComponent(status)}` : ''
  const response = await fetch(`${API_BASE}/api/change-requests${query}`)
  if (!response.ok) {
    throw new Error(await readError(response))
  }
  return response.json()
}

export async function createChangeRequest(payload) {
  const response = await fetch(`${API_BASE}/api/change-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) {
    throw new Error(await readError(response))
  }
  return response.json()
}

export async function resolveChangeRequest(requestId, payload) {
  const response = await fetch(
    `${API_BASE}/api/change-requests/${encodeURIComponent(requestId)}/resolve`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  )
  if (!response.ok) {
    throw new Error(await readError(response))
  }
  return response.json()
}
