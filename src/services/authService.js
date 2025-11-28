import api from './api'

export const login = async (login, password) => {
  const response = await api.post('/auth/login', { login, password })
  return response.data
}

export const getUser = async () => {
  const response = await api.get('/user')
  return response.data
}
