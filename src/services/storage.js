/**
 * Helper centralizado de storage.
 *
 * "Lembrar de mim" marcado  → localStorage  (persiste entre sessões)
 * "Lembrar de mim" desmarcado → sessionStorage (limpa ao fechar o navegador)
 */

const STORAGE_KEY = 'storage_type' // 'local' | 'session'

function active() {
  const type = localStorage.getItem(STORAGE_KEY)
  return type === 'session' ? sessionStorage : localStorage
}

export function setRemember(remember) {
  localStorage.setItem(STORAGE_KEY, remember ? 'local' : 'session')
}

export function getToken() {
  return active().getItem('token')
}

export function getUser() {
  const raw = active().getItem('user')
  return raw ? JSON.parse(raw) : null
}

export function getUserRaw() {
  return active().getItem('user')
}

export function saveAuth(token, user) {
  const storage = active()
  storage.setItem('token', token)
  storage.setItem('user', JSON.stringify(user))
}

export function setRememberedCredentials(username, password) {
  if (username) {
    localStorage.setItem('remembered_user', username)
    localStorage.setItem('remembered_pass', btoa(password))
  } else {
    localStorage.removeItem('remembered_user')
    localStorage.removeItem('remembered_pass')
  }
}

export function getRememberedCredentials() {
  const user = localStorage.getItem('remembered_user') || ''
  const pass = localStorage.getItem('remembered_pass')
  return { user, pass: pass ? atob(pass) : '' }
}

export function clearAuth() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  sessionStorage.removeItem('token')
  sessionStorage.removeItem('user')
  localStorage.removeItem(STORAGE_KEY)
}
