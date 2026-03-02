<template>
  <AuthLayout>
      <div class="mb-6">
        <h2 class="text-xl font-bold text-gray-900">Entrar</h2>
        <p class="mt-1 text-sm text-gray-500">Acesse sua conta para continuar.</p>
      </div>
      <!-- Mensagem de status (ex: após redefinição de senha) -->
      <div
        v-if="status"
        class="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700 ring-1 ring-green-600/20"
      >
        {{ status }}
      </div>

      <form @submit.prevent="handleLogin" class="space-y-5" novalidate>
        <!-- Campo Usuário -->
        <div>
          <label for="usuario" class="block text-sm font-medium text-gray-700 mb-1">
            Usuário
          </label>
          <div class="relative">
            <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <UserIcon class="w-5 h-5" />
            </span>
            <input
              ref="usuarioInput"
              v-model="usuario"
              id="usuario"
              type="text"
              placeholder="Digite seu usuário"
              autocomplete="username"
              @blur="validateField('usuario')"
              class="w-full border rounded-lg pl-10 pr-4 py-2.5 text-sm transition-all duration-200 focus:bg-blue-50/50 focus:outline-none"
              :class="erroUsuario ? 'border-red-400' : 'border-gray-300'"
            />
          </div>
          <p v-if="erroUsuario" class="text-red-500 text-xs mt-2 animate-fade-in">
            {{ erroUsuario }}
          </p>
        </div>

        <!-- Campo Senha -->
        <div>
          <div class="flex items-center justify-between mb-1">
            <label for="senha" class="block text-sm font-medium text-gray-700">Senha</label>
            <RouterLink
              to="/recuperar-senha"
              tabindex="-1"
              class="text-xs font-medium hover:underline transition-colors" style="color: #093F87"
            >
              Esqueceu sua senha?
            </RouterLink>
          </div>
          <div class="relative">
            <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <LockClosedIcon class="w-5 h-5" />
            </span>
            <input
              v-model="senha"
              :type="mostrarSenha ? 'text' : 'password'"
              id="senha"
              placeholder="••••••••"
              autocomplete="current-password"
              @blur="validateField('senha')"
              class="w-full border rounded-lg pl-10 pr-10 py-2.5 text-sm transition-all duration-200 focus:bg-blue-50/50 focus:outline-none"
              :class="erroSenha ? 'border-red-400' : 'border-gray-300'"
            />
            <button
              type="button"
              @click="mostrarSenha = !mostrarSenha"
              class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 transition-colors"
              tabindex="-1"
              aria-label="Mostrar ou ocultar senha"
            >
              <EyeIcon v-if="!mostrarSenha" class="w-5 h-5" />
              <EyeSlashIcon v-else class="w-5 h-5" />
            </button>
          </div>
          <p v-if="erroSenha" class="text-red-500 text-xs mt-2 animate-fade-in">
            {{ erroSenha }}
          </p>
        </div>

        <!-- Lembrar de mim -->
        <div class="flex items-center">
          <input
            id="lembrar"
            v-model="lembrar"
            type="checkbox"
            class="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary transition"
          />
          <label for="lembrar" class="ml-2 text-sm text-gray-600 select-none cursor-pointer">
            Lembrar de mim
          </label>
        </div>

        <!-- Botão de Login -->
        <button
          type="submit"
          :disabled="loading"
          class="btn-primary flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg
            v-if="loading"
            class="animate-spin h-5 w-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          {{ loading ? 'Entrando...' : 'Entrar' }}
        </button>

        <!-- Mensagem de erro -->
        <transition name="fade">
          <p
            v-if="mensagemErro"
            class="text-red-500 text-sm text-center font-medium animate-fade-in"
          >
            {{ mensagemErro }}
          </p>
        </transition>
      </form>
  </AuthLayout>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { UserIcon, LockClosedIcon, EyeIcon, EyeSlashIcon } from '@heroicons/vue/24/outline'
import AuthLayout from '@/layouts/AuthLayout.vue'
import { login } from '@/services/authService'
import { getRememberedCredentials, setRememberedCredentials } from '@/services/storage'

const router = useRouter()
const route = useRoute()

const usuario = ref('')
const senha = ref('')
const loading = ref(false)
const mostrarSenha = ref(false)
const lembrar = ref(false)
const status = ref('')

const erroUsuario = ref('')
const erroSenha = ref('')
const mensagemErro = ref('')

const usuarioInput = ref(null)

onMounted(() => {
  const saved = getRememberedCredentials()
  if (saved.user) {
    usuario.value = saved.user
    senha.value = saved.pass
    lembrar.value = true
  }

  usuarioInput.value?.focus()
  if (route.query.status) {
    status.value = route.query.status
  }
})

watch(mensagemErro, (val) => {
  if (val) {
    setTimeout(() => {
      mensagemErro.value = ''
    }, 4000)
  }
})

const validateField = (field) => {
  if (field === 'usuario') {
    erroUsuario.value = usuario.value.trim() ? '' : 'Informe seu usuário.'
  }
  if (field === 'senha') {
    erroSenha.value = senha.value ? '' : 'Informe sua senha.'
  }
}

const handleLogin = async () => {
  mensagemErro.value = ''

  validateField('usuario')
  validateField('senha')

  if (erroUsuario.value || erroSenha.value) {
    mensagemErro.value = 'Preencha todos os campos obrigatórios.'
    return
  }

  loading.value = true
  try {
    const data = await login(usuario.value, senha.value, lembrar.value)

    if (data.success) {
      if (lembrar.value) {
        setRememberedCredentials(usuario.value, senha.value)
      } else {
        setRememberedCredentials('', '')
      }
      router.push('/dashboard')
    } else {
      mensagemErro.value = data.message || 'Usuário ou senha inválidos.'
      senha.value = ''
    }
  } catch (err) {
    mensagemErro.value =
      err?.response?.data?.message ||
      (Array.isArray(err?.response?.data?.errors)
        ? err.response.data.errors.join(' | ')
        : 'Erro ao conectar ao servidor. Tente novamente.')
    senha.value = ''
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Input focus — borda azul + anel sutil */
input:focus {
  border-color: #093F87;
  box-shadow: 0 0 0 3px rgba(9, 63, 135, 0.1);
}

/* Botão primário — gradiente + hover elegante */
.btn-primary {
  background: linear-gradient(135deg, #093F87 0%, #0B56B3 100%);
  box-shadow: 0 4px 14px 0 rgba(9, 63, 135, 0.35);
  transition: all 0.2s ease;
}

.btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #0B56B3 0%, #1565C0 100%);
  box-shadow: 0 6px 20px 0 rgba(9, 63, 135, 0.45);
  transform: translateY(-1px);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 2px 8px 0 rgba(9, 63, 135, 0.3);
}
</style>
