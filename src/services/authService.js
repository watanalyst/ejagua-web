import api from './api'
import { setRemember, saveAuth } from './storage'

export const login = async (login, password, remember = false) => {
  const { data } = await api.post('/auth/login', { login, password })

  if (data.success) {
    setRemember(remember)
    saveAuth(data.data.token, data.data.user)
  }

  return data
}

export const forgotPassword = async (email) => {
  const { data } = await api.post('/auth/forgot-password', { email })
  return data
}

export const getUser = async () => {
  const { data } = await api.get('/user')
  return data
}
