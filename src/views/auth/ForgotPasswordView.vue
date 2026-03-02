<template>
  <AuthLayout>
      <div class="mb-6">
        <h2 class="text-xl font-bold text-gray-900">Recuperar Senha</h2>
        <p class="mt-1 text-sm text-gray-500">Digite seu e-mail para receber o link de redefinição.</p>
      </div>

      <form @submit.prevent="handleRecuperar" class="space-y-5" novalidate>
        <!-- Campo E-mail -->
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
          <div class="relative">
            <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <EnvelopeIcon class="w-5 h-5" />
            </span>
            <input
              ref="emailInput"
              v-model="email"
              id="email"
              type="email"
              placeholder="Digite seu e-mail"
              autocomplete="email"
              @blur="validateEmail"
              class="w-full border rounded-lg pl-10 pr-4 py-2.5 text-sm transition-all duration-200 focus:bg-blue-50/50 focus:outline-none"
              :class="erroEmail ? 'border-red-400' : 'border-gray-300'"
            />
          </div>
          <p v-if="erroEmail" class="text-red-500 text-xs mt-1 animate-fade-in">
            {{ erroEmail }}
          </p>
        </div>

        <!-- Botão Enviar -->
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
          {{ loading ? 'Enviando...' : 'Enviar link de recuperação' }}
        </button>

        <!-- Mensagem de sucesso -->
        <transition name="fade">
          <p
            v-if="mensagemSucesso"
            class="text-green-600 text-sm text-center font-medium animate-fade-in"
          >
            {{ mensagemSucesso }}
          </p>
        </transition>

        <!-- Mensagem de erro -->
        <transition name="fade">
          <p
            v-if="mensagemErro"
            class="text-red-500 text-sm text-center font-medium animate-fade-in"
          >
            {{ mensagemErro }}
          </p>
        </transition>

        <!-- Voltar ao login -->
        <div class="text-center pt-2">
          <RouterLink
            to="/login"
            class="inline-flex items-center gap-1 text-sm font-medium transition-colors hover:underline" style="color: #093F87"
          >
            <ArrowLeftIcon class="w-4 h-4" />
            Voltar ao login
          </RouterLink>
        </div>
      </form>
  </AuthLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { EnvelopeIcon, ArrowLeftIcon } from '@heroicons/vue/24/outline'
import AuthLayout from '@/layouts/AuthLayout.vue'
import { forgotPassword } from '@/services/authService'

const email = ref('')
const loading = ref(false)
const mensagemSucesso = ref('')
const mensagemErro = ref('')
const erroEmail = ref('')

const emailInput = ref(null)

onMounted(() => {
  emailInput.value?.focus()
})

const validateEmail = () => {
  if (!email.value.trim()) {
    erroEmail.value = 'Informe seu e-mail.'
    return false
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.value)) {
    erroEmail.value = 'Informe um e-mail válido.'
    return false
  }
  erroEmail.value = ''
  return true
}

const handleRecuperar = async () => {
  mensagemSucesso.value = ''
  mensagemErro.value = ''

  if (!validateEmail()) {
    return
  }

  loading.value = true
  try {
    const data = await forgotPassword(email.value)

    if (data?.success === true || data?.status === true) {
      mensagemSucesso.value =
        data?.message || 'Enviamos um link de redefinição para o seu e-mail.'
      email.value = ''
    } else if (data?.success === false || data?.status === false) {
      mensagemErro.value = data?.message || data?.error || 'Erro ao redefinir senha.'
    } else {
      mensagemSucesso.value =
        data?.message ||
        'Solicitação enviada. Se o e-mail existir, você receberá o link de redefinição.'
      email.value = ''
    }
  } catch (err) {
    mensagemErro.value =
      err?.response?.data?.message ||
      (Array.isArray(err?.response?.data?.errors)
        ? err.response.data.errors.join(' | ')
        : 'Erro ao conectar ao servidor. Tente novamente.')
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
