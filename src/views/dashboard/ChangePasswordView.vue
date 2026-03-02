<template>
  <div class="flex justify-center">
    <div class="w-full max-w-md">
      <div
        class="bg-white rounded-2xl overflow-hidden"
        style="box-shadow: 0 1px 3px rgba(0,0,0,0.04), 0 0 0 1px rgba(0,0,0,0.02)"
      >
        <!-- Barra gradiente superior -->
        <div class="h-1.5" style="background: linear-gradient(to right, #0A1E44, #093F87, #1565C0)"></div>

        <div class="px-8 py-8">
          <form @submit.prevent="alterarSenha" class="space-y-5" novalidate>
            <!-- Senha atual -->
            <div>
              <label for="senhaAtual" class="block text-sm font-medium text-gray-700 mb-1">
                Senha atual
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <LockClosedIcon class="w-5 h-5" />
                </span>
                <input
                  ref="senhaAtualInput"
                  v-model="senhaAtual"
                  :type="mostrarAtual ? 'text' : 'password'"
                  id="senhaAtual"
                  placeholder="••••••••"
                  autocomplete="current-password"
                  @blur="validateField('senhaAtual')"
                  class="w-full border rounded-lg pl-10 pr-10 py-2.5 text-sm transition-all duration-200 focus:bg-blue-50/50 focus:outline-none"
                  :class="erroSenhaAtual ? 'border-red-400' : 'border-gray-300'"
                />
                <button
                  type="button"
                  @click="mostrarAtual = !mostrarAtual"
                  class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 transition-colors"
                  tabindex="-1"
                >
                  <EyeIcon v-if="!mostrarAtual" class="w-5 h-5" />
                  <EyeSlashIcon v-else class="w-5 h-5" />
                </button>
              </div>
              <p v-if="erroSenhaAtual" class="text-red-500 text-xs mt-2">{{ erroSenhaAtual }}</p>
            </div>

            <!-- Nova senha -->
            <div>
              <label for="novaSenha" class="block text-sm font-medium text-gray-700 mb-1">
                Nova senha
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <KeyIcon class="w-5 h-5" />
                </span>
                <input
                  v-model="novaSenha"
                  :type="mostrarNova ? 'text' : 'password'"
                  id="novaSenha"
                  placeholder="••••••••"
                  autocomplete="new-password"
                  @blur="validateField('novaSenha')"
                  class="w-full border rounded-lg pl-10 pr-10 py-2.5 text-sm transition-all duration-200 focus:bg-blue-50/50 focus:outline-none"
                  :class="erroNovaSenha ? 'border-red-400' : 'border-gray-300'"
                />
                <button
                  type="button"
                  @click="mostrarNova = !mostrarNova"
                  class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 transition-colors"
                  tabindex="-1"
                >
                  <EyeIcon v-if="!mostrarNova" class="w-5 h-5" />
                  <EyeSlashIcon v-else class="w-5 h-5" />
                </button>
              </div>
              <p v-if="erroNovaSenha" class="text-red-500 text-xs mt-2">{{ erroNovaSenha }}</p>
            </div>

            <!-- Confirmar nova senha -->
            <div>
              <label for="confirmarSenha" class="block text-sm font-medium text-gray-700 mb-1">
                Confirmar nova senha
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <KeyIcon class="w-5 h-5" />
                </span>
                <input
                  v-model="confirmarSenha"
                  :type="mostrarConfirmar ? 'text' : 'password'"
                  id="confirmarSenha"
                  placeholder="••••••••"
                  autocomplete="new-password"
                  @blur="validateField('confirmarSenha')"
                  class="w-full border rounded-lg pl-10 pr-10 py-2.5 text-sm transition-all duration-200 focus:bg-blue-50/50 focus:outline-none"
                  :class="erroConfirmarSenha ? 'border-red-400' : 'border-gray-300'"
                />
                <button
                  type="button"
                  @click="mostrarConfirmar = !mostrarConfirmar"
                  class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 transition-colors"
                  tabindex="-1"
                >
                  <EyeIcon v-if="!mostrarConfirmar" class="w-5 h-5" />
                  <EyeSlashIcon v-else class="w-5 h-5" />
                </button>
              </div>
              <p v-if="erroConfirmarSenha" class="text-red-500 text-xs mt-2">{{ erroConfirmarSenha }}</p>
            </div>

            <!-- Botão -->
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
              {{ loading ? 'Salvando...' : 'Salvar Senha' }}
            </button>

            <!-- Mensagens -->
            <transition name="fade">
              <p v-if="mensagemSucesso" class="text-green-600 text-sm text-center font-medium">
                {{ mensagemSucesso }}
              </p>
            </transition>
            <transition name="fade">
              <p v-if="mensagemErro" class="text-red-500 text-sm text-center font-medium">
                {{ mensagemErro }}
              </p>
            </transition>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { LockClosedIcon, KeyIcon, EyeIcon, EyeSlashIcon } from '@heroicons/vue/24/outline'
import api from '@/services/api'
import { getToken, getUser, clearAuth } from '@/services/storage'

const router = useRouter()

const senhaAtual = ref('')
const novaSenha = ref('')
const confirmarSenha = ref('')
const mostrarAtual = ref(false)
const mostrarNova = ref(false)
const mostrarConfirmar = ref(false)
const loading = ref(false)
const mensagemSucesso = ref('')
const mensagemErro = ref('')

const erroSenhaAtual = ref('')
const erroNovaSenha = ref('')
const erroConfirmarSenha = ref('')

const senhaAtualInput = ref(null)

onMounted(() => {
  senhaAtualInput.value?.focus()
})

const validateField = (field) => {
  if (field === 'senhaAtual') {
    erroSenhaAtual.value = senhaAtual.value ? '' : 'Informe sua senha atual.'
  }
  if (field === 'novaSenha') {
    erroNovaSenha.value = novaSenha.value ? '' : 'Informe a nova senha.'
    if (novaSenha.value && senhaAtual.value && novaSenha.value === senhaAtual.value) {
      erroNovaSenha.value = 'A nova senha deve ser diferente da atual.'
    }
  }
  if (field === 'confirmarSenha') {
    if (!confirmarSenha.value) {
      erroConfirmarSenha.value = 'Confirme a nova senha.'
    } else if (confirmarSenha.value !== novaSenha.value) {
      erroConfirmarSenha.value = 'As senhas não coincidem.'
    } else {
      erroConfirmarSenha.value = ''
    }
  }
}

const alterarSenha = async () => {
  mensagemSucesso.value = ''
  mensagemErro.value = ''

  validateField('senhaAtual')
  validateField('novaSenha')
  validateField('confirmarSenha')

  if (erroSenhaAtual.value || erroNovaSenha.value || erroConfirmarSenha.value) {
    return
  }

  loading.value = true

  try {
    const token = getToken()
    const user = getUser() || {}

    if (!token || !user?.supplier_code) {
      mensagemErro.value = 'Sessão expirada. Faça login novamente.'
      clearAuth()
      router.push('/login')
      return
    }

    const payload = {
      supplier_code: Number(user.supplier_code),
      email: user.email,
      password: senhaAtual.value,
      new_password: novaSenha.value,
      new_password_confirmation: confirmarSenha.value,
    }

    const response = await api.post('/auth/update-password', payload)

    if (response?.data?.success) {
      mensagemSucesso.value = 'Senha alterada com sucesso! Redirecionando...'
      senhaAtual.value = ''
      novaSenha.value = ''
      confirmarSenha.value = ''

      setTimeout(() => {
        clearAuth()
        router.push('/login')
      }, 1500)
    } else {
      mensagemErro.value = response?.data?.message || 'Não foi possível alterar a senha.'
    }
  } catch (error) {
    mensagemErro.value =
      error.response?.data?.message ||
      (Array.isArray(error.response?.data?.errors)
        ? error.response.data.errors.join(' | ')
        : 'Erro ao conectar ao servidor.')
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

input:focus {
  border-color: #093F87;
  box-shadow: 0 0 0 3px rgba(9, 63, 135, 0.1);
}

.btn-primary {
  background: linear-gradient(135deg, #093F87 0%, #0B56B3 100%);
  box-shadow: 0 4px 14px 0 rgba(9, 63, 135, 0.35);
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
