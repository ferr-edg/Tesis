/**
 * Cuentas de demostración del prototipo.
 * No son usuarios reales ni credenciales de un sistema productivo.
 */

export const DEMO_USERS = [
  {
    username: 'admin',
    password: 'admin123',
    name: 'Administrador',
    role: 'administrador',
    roleLabel: 'Administrador',
    initials: 'AD',
    description: 'Acceso completo: carga de datos, modelo y configuración.',
  },
  {
    username: 'trabajador',
    password: 'tienda123',
    name: 'Trabajador',
    role: 'trabajador',
    roleLabel: 'Trabajador',
    initials: 'TR',
    description: 'Consulta transacciones, revisa anomalías y ve reportes.',
  },
]

export const ADMIN_ONLY_PATHS = ['/cargar-datos', '/configuracion']

export function findDemoUser(username, password) {
  const user = DEMO_USERS.find(
    (item) => item.username === username.trim().toLowerCase() && item.password === password,
  )
  if (!user) return null
  const { password: _password, ...session } = user
  return session
}
