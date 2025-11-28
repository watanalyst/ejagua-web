<template>
  <div class="max-w-lg mx-auto mt-10 bg-white shadow-lg rounded-2xl p-8">
    <h2 class="text-2xl font-semibold text-gray-700 mb-6 text-center">Alterar Senha</h2>

    <form @submit.prevent="alterarSenha" class="space-y-4">
      <!-- Senha atual -->
      <div>
        <label for="senhaAtual" class="block text-sm font-medium text-gray-700 mb-1">
          Senha atual
        </label>
        <input
          v-model="senhaAtual"
          id="senhaAtual"
          type="password"
          placeholder="Digite sua senha atual"
          class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#093F87] focus:outline-none"
          required
        />
      </div>

      <!-- Nova senha -->
      <div>
        <label for="novaSenha" class="block text-sm font-medium text-gray-700 mb-1">
          Nova senha
        </label>
        <input
          v-model="novaSenha"
          id="novaSenha"
          type="password"
          placeholder="Digite a nova senha"
          class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#093F87] focus:outline-none"
          required
        />
      </div>

      <!-- Confirmar nova senha -->
      <div>
        <label for="confirmarSenha" class="block text-sm font-medium text-gray-700 mb-1">
          Confirmar nova senha
        </label>
        <input
          v-model="confirmarSenha"
          id="confirmarSenha"
          type="password"
          placeholder="Confirme a nova senha"
          class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#093F87] focus:outline-none"
          required
        />
        <p v-if="erroConfirmacao" class="text-red-500 text-xs mt-1">As senhas não coincidem.</p>
      </div>

      <!-- Botão -->
      <button
        type="submit"
        :disabled="loading"
        class="w-full bg-[#093F87] text-white py-2 rounded-lg font-semibold shadow-md hover:bg-[#0B56B3] focus:ring-2 focus:ring-[#0B56B3] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {{ loading ? 'Salvando...' : 'Salvar Senha' }}
      </button>

      <!-- Mensagens -->
      <p v-if="mensagemSucesso" class="text-green-600 text-sm text-center mt-3 font-medium">
        {{ mensagemSucesso }}
      </p>
      <p v-if="mensagemErro" class="text-red-500 text-sm text-center mt-3 font-medium">
        {{ mensagemErro }}
      </p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

const router = useRouter()

const senhaAtual = ref('')
const novaSenha = ref('')
const confirmarSenha = ref('')
const erroConfirmacao = ref(false)
const loading = ref(false)
const mensagemSucesso = ref('')
const mensagemErro = ref('')

const alterarSenha = async () => {
  mensagemSucesso.value = ''
  mensagemErro.value = ''

  // validações básicas
  if (!senhaAtual.value || !novaSenha.value || !confirmarSenha.value) {
    mensagemErro.value = 'Preencha todos os campos.'
    return
  }
  if (novaSenha.value !== confirmarSenha.value) {
    erroConfirmacao.value = true
    mensagemErro.value = 'As senhas não coincidem.'
    return
  }
  erroConfirmacao.value = false
  if (senhaAtual.value === novaSenha.value) {
    mensagemErro.value = 'A nova senha deve ser diferente da senha atual.'
    return
  }

  loading.value = true

  try {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || '{}')

    if (!token || !user?.supplier_code) {
      mensagemErro.value = 'Sessão expirada. Faça login novamente.'
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      router.push('/login')
      return
    }

    // Montagem do payload conforme backend
    const payload = {
      supplier_code: Number(user.supplier_code),
      email: user.email,
      password: senhaAtual.value,
      new_password: novaSenha.value,
      new_password_confirmation: confirmarSenha.value,
    }

    // Log de debug (modo dev)
    if (import.meta.env.DEV) console.info('➡️ Payload enviado:', payload)

    const response = await api.post('/auth/update-password', payload)

    if (response?.data?.success) {
      mensagemSucesso.value = 'Senha alterada com sucesso! Faça login novamente.'
      senhaAtual.value = ''
      novaSenha.value = ''
      confirmarSenha.value = ''

      setTimeout(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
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

    if (import.meta.env.DEV) console.error('❌ Erro ao alterar senha:', error.response || error)
  } finally {
    loading.value = false
  }
}
</script>
