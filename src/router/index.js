import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/services/storage'

// Telas públicas
import LoginView from '@/views/auth/LoginView.vue'
import ForgotPasswordView from '@/views/auth/ForgotPasswordView.vue'

// Layout principal
import DashboardLayout from '@/layouts/DashboardLayout.vue'

// Módulo Usuários
import UsersView from '@/views/dashboard/users/UsersView.vue'
import UserCreateView from '@/views/dashboard/users/UserCreateView.vue'
import UserEditView from '@/views/dashboard/users/UserEditView.vue'

// Módulo Clientes
import CustomersView from '@/views/dashboard/customers/CustomersView.vue'

// Alterar Senha
import ChangePasswordView from '@/views/dashboard/ChangePasswordView.vue'

const routes = [
  // 🟢 Login
  { path: '/login', name: 'login', component: LoginView },

  // 🟢 Recuperar Senha (pública)
  { path: '/recuperar-senha', name: 'forgot-password', component: ForgotPasswordView },

  // 🟢 Área logada (Dashboard)
  {
    path: '/dashboard',
    component: DashboardLayout,
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/views/dashboard/HomeView.vue'),
        meta: { title: 'Painel' },
      },

      // 👥 Módulo Usuários
      {
        path: 'users',
        name: 'users',
        component: UsersView,
        meta: { title: 'Usuários' },
      },
      {
        path: 'users/create',
        name: 'user-create',
        component: UserCreateView,
        meta: { title: 'Novo Usuário', parent: { name: 'users', title: 'Usuários' } },
      },
      {
        path: 'users/:id/edit',
        name: 'user-edit',
        component: UserEditView,
        meta: { title: 'Editar Usuário', parent: { name: 'users', title: 'Usuários' } },
      },

      // 🏢 Módulo Clientes
      {
        path: 'customers',
        name: 'customers',
        component: CustomersView,
        meta: { title: 'Clientes' },
      },

      // 🔐 Alterar senha do usuário logado
      {
        path: 'change-password',
        name: 'change-password',
        component: ChangePasswordView,
        meta: { title: 'Alterar Senha' },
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
  const isAuthenticated = !!getToken()

  if (!isAuthenticated && to.path.startsWith('/dashboard')) {
    next('/login')
  } else if (isAuthenticated && to.path === '/login') {
    next('/dashboard')
  } else {
    next()
  }
})

export default router
