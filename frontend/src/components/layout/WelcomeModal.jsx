import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'

const SESSION_KEY = 'anomaly-detector-welcome-seen'

function greetingForHour(hour) {
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

function WelcomeModal() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [greeting, setGreeting] = useState('Bienvenido')

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) return
    setGreeting(greetingForHour(new Date().getHours()))
    setOpen(true)
  }, [])

  function close() {
    sessionStorage.setItem(SESSION_KEY, '1')
    setOpen(false)
  }

  if (!open) return null

  return (
    <div className="modal-backdrop welcome-backdrop" role="presentation" onClick={close}>
      <div
        className="modal welcome-modal"
        role="dialog"
        aria-labelledby="welcome-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="welcome-mark" aria-hidden="true">
          AD
        </div>
        <h2 id="welcome-title">{greeting}</h2>
        <p className="welcome-lead">
          {user?.name || 'Usuario'}, bienvenido a ANOMALY DETECTOR
        </p>
        <p className="muted">
          Entraste como {user?.roleLabel || 'usuario'}. Esta herramienta analiza transacciones
          presenciales y señala comportamientos potencialmente anómalos. No afirma fraude ni
          procesa pagos.
        </p>
        <button type="button" className="btn btn-primary welcome-action" onClick={close}>
          Comenzar
        </button>
      </div>
    </div>
  )
}

export default WelcomeModal
