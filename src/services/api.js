import axios from 'axios'
import router from '@/router'

// ✅ Instância Axios centralizada
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://10.1.1.24:8000/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'X-Platform': 'web',
  },
})

// ✅ Interceptador de requisição
api.interceptors.request.use(
  (config) => {
    // 🔒 Lista de endpoints públicos (sem token)
    const publicEndpoints = ['/auth/login', '/auth/forgot-password', '/auth/register']

    // 🔧 Usa o pathname real, ignorando o baseURL
    const endpointPath = config.url?.replace(config.baseURL, '') || ''

    if (!publicEndpoints.some((path) => endpointPath.startsWith(path))) {
      const token = localStorage.getItem('token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } else {
      // 🔓 Remove qualquer token em rota pública
      delete config.headers.Authorization
    }

    // Log no modo de desenvolvimento
    if (import.meta.env.DEV) {
      console.info('➡️ Request:', config.method?.toUpperCase(), config.url)
    }

    return config
  },
  (error) => {
    if (import.meta.env.DEV) console.error('❌ Erro na requisição:', error)
    return Promise.reject(error)
  },
)

// ✅ Interceptador de resposta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status

    // 🔒 Sessão expirada
    if (status === 401 || status === 419) {
      console.warn('⚠️ Sessão expirada ou token inválido.')
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      router.push('/login')
    }

    // Log detalhado no modo dev
    if (import.meta.env.DEV) {
      console.error(
        `❌ [${status || 'NETWORK'}] ${error.config?.url || ''}`,
        error.response?.data || error.message,
      )
    }

    return Promise.reject(error)
  },
)

export default api
