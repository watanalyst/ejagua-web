<template>
  <div
    class="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-gray-100 to-gray-200 px-4 py-8 sm:py-0"
  >
    <div
      class="bg-white rounded-2xl shadow-2xl p-8 sm:p-10 w-full max-w-md flex flex-col items-center"
    >
      <!-- Logo -->
      <img
        src="@/assets/img/logo_ejagua.svg"
        alt="Logo Ejagua"
        class="w-24 h-24 mb-4 drop-shadow-md"
      />

      <!-- Título -->
      <h1 class="text-2xl font-semibold text-gray-700 mb-2 text-center">Recuperar Senha</h1>

      <!-- Subtítulo -->
      <p class="text-sm text-gray-500 text-center mb-6">
        Digite seu e-mail para receber o link de redefinição.
      </p>

      <!-- Formulário -->
      <form @submit.prevent="recuperarSenha" class="w-full space-y-4">
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
          <input
            v-model="email"
            id="email"
            type="email"
            placeholder="Digite seu e-mail"
            class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#093F87] focus:outline-none"
            required
          />
        </div>

        <!-- Botão -->
        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-[#093F87] text-white py-2 rounded-lg font-semibold shadow-md hover:bg-[#0B56B3] focus:ring-2 focus:ring-[#0B56B3] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {{ loading ? 'Enviando...' : 'Enviar link de recuperação' }}
        </button>

        <!-- 🔹 Mensagens de retorno -->
        <p v-if="mensagemSucesso" class="text-[#00B050] text-sm text-center mt-3 font-medium">
          {{ mensagemSucesso }}
        </p>
        <p v-if="mensagemErro" class="text-red-500 text-sm text-center mt-3 font-medium">
          {{ mensagemErro }}
        </p>

        <!-- Voltar -->
        <div class="text-center mt-4">
          <RouterLink
            to="/login"
            class="text-xs font-medium text-[#093F87] hover:text-[#0B56B3] transition hover:underline"
          >
            Voltar ao login
          </RouterLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import api from '@/services/api'

const email = ref('')
const loading = ref(false)
const mensagemSucesso = ref('')
const mensagemErro = ref('')

const recuperarSenha = async () => {
  mensagemSucesso.value = ''
  mensagemErro.value = ''

  if (!email.value) {
    mensagemErro.value = 'Por favor, informe seu e-mail.'
    return
  }

  loading.value = true
  try {
    const { data } = await api.post('/auth/forgot-password', { email: email.value })
    console.log('📩 Resposta do backend:', data) // 🔍 debug - veja no console o retorno real

    // ✅ Ajuste flexível para diferentes formatos de resposta
    if (data?.success === true || data?.status === true) {
      mensagemSucesso.value =
        data?.message || data?.msg || 'Enviamos um link de redefinição para o seu e-mail.'
      email.value = ''
    } else if (data?.success === false || data?.status === false) {
      mensagemErro.value = data?.message || data?.error || 'Erro ao redefinir senha.'
    } else {
      // caso backend responda 200 sem success/status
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
