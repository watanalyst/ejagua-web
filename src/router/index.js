import { createRouter, createWebHistory } from 'vue-router'

// Telas públicas
import LoginView from '@/views/auth/LoginView.vue'
import RecuperarSenhaView from '@/views/auth/RecuperarSenhaView.vue'

// Layout principal
import DashboardLayout from '@/layouts/DashboardLayout.vue'

// Módulo Usuários
import UsersView from '@/views/dashboard/users/UsersView.vue'
import UserCreateView from '@/views/dashboard/users/UserCreateView.vue'

// Alterar Senha
import AlterarSenhaView from '@/views/dashboard/AlterarSenhaView.vue'

const routes = [
  // 🟢 Login
  { path: '/login', name: 'login', component: LoginView },

  // 🟢 Recuperar Senha (pública)
  { path: '/recuperar-senha', name: 'recuperar-senha', component: RecuperarSenhaView },

  // 🟢 Área logada (Dashboard)
  {
    path: '/dashboard',
    component: DashboardLayout,
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/views/dashboard/HomeView.vue'),
      },

      // 👥 Módulo Usuários
      {
        path: 'users',
        name: 'users',
        component: UsersView,
      },
      {
        path: 'users/create',
        name: 'user-create',
        component: UserCreateView,
      },

      // 🔐 Alterar senha do usuário logado
      {
        path: 'alterar-senha',
        name: 'alterar-senha',
        component: AlterarSenhaView,
      },
    ],
  },

  // 🔁 Redirecionamento padrão
  { path: '/', redirect: '/login' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 🔒 Proteção de rotas
router.beforeEach((to, from, next) => {
  const isAuthenticated = !!localStorage.getItem('token')

  if (!isAuthenticated && to.path.startsWith('/dashboard')) {
    next('/login')
  } else if (isAuthenticated && to.path === '/login') {
    next('/dashboard')
  } else {
    next()
  }
})

export default router
