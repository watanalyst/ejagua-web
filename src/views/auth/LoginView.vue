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
        alt="Logo Ejaguá"
        class="w-28 h-28 mb-4 drop-shadow-md"
      />

      <!-- Título -->
      <h1 class="text-2xl font-semibold text-gray-700 mb-6 text-center">E-Jagua</h1>

      <!-- Formulário -->
      <form @submit.prevent="loginHandler" class="w-full space-y-4">
        <div>
          <label for="usuario" class="block text-sm font-medium text-gray-700 mb-1">
            Usuário
          </label>
          <input
            v-model="usuario"
            id="usuario"
            type="text"
            placeholder="Digite seu usuário"
            class="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#093F87] focus:outline-none"
            :class="{ 'border-red-500': erroUsuario }"
          />
          <p v-if="erroUsuario" class="text-red-500 text-xs mt-1">Digite seu usuário.</p>
        </div>

        <div>
          <label for="senha" class="block text-sm font-medium text-gray-700 mb-1">Senha</label>

          <div class="relative">
            <input
              v-model="senha"
              :type="mostrarSenha ? 'text' : 'password'"
              id="senha"
              placeholder="Digite sua senha"
              class="w-full border rounded-lg px-4 py-2 pr-10 focus:ring-2 focus:ring-[#093F87] focus:outline-none"
              :class="{ 'border-red-500': erroSenha }"
            />

            <!-- Ícone para mostrar/ocultar senha -->
            <button
              type="button"
              @click="mostrarSenha = !mostrarSenha"
              class="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
            >
              <EyeIcon v-if="!mostrarSenha" class="w-5 h-5" />
              <EyeSlashIcon v-else class="w-5 h-5" />
            </button>
          </div>

          <p v-if="erroSenha" class="text-red-500 text-xs mt-1">Digite sua senha.</p>

          <div class="flex justify-end mt-1">
            <RouterLink
              to="/recuperar-senha"
              class="text-xs font-medium text-[#093F87] hover:text-[#0B56B3] hover:underline transition"
            >
              Esqueceu a senha?
            </RouterLink>
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-[#093F87] text-white py-2 rounded-lg font-semibold shadow-md hover:bg-[#0B56B3] focus:ring-2 focus:ring-[#0B56B3] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {{ loading ? 'Entrando...' : 'Entrar' }}
        </button>

        <!-- 🔹 Mensagem de erro -->
        <transition name="fade">
          <p
            v-if="mensagemErro"
            class="text-red-500 text-sm text-center mt-3 font-medium animate-fade-in"
          >
            {{ mensagemErro }}
          </p>
        </transition>
      </form>
    </div>
  </div>
</template>

<script setup>
import { EyeIcon, EyeSlashIcon } from '@heroicons/vue/24/outline'
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

const router = useRouter()

const usuario = ref('')
const senha = ref('')
const loading = ref(false)
const erroUsuario = ref(false)
const erroSenha = ref(false)
const mensagemErro = ref('')
const mostrarSenha = ref(false)

// 🔹 Remove automaticamente a mensagem após 4 segundos
watch(mensagemErro, (val) => {
  if (val) {
    setTimeout(() => {
      mensagemErro.value = ''
    }, 4000)
  }
})

const loginHandler = async () => {
  mensagemErro.value = ''
  erroUsuario.value = !usuario.value
  erroSenha.value = !senha.value

  if (erroUsuario.value || erroSenha.value) {
    mensagemErro.value = 'Preencha todos os campos obrigatórios.'
    return
  }

  loading.value = true
  try {
    const { data } = await api.post('/auth/login', {
      login: usuario.value,
      password: senha.value,
    })

    if (data.success) {
      localStorage.setItem('token', data.data.token)
      localStorage.setItem('user', JSON.stringify(data.data.user))
      router.push('/dashboard')
    } else {
      mensagemErro.value = data.message || 'Usuário ou senha inválidos.'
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

<style>
/* ✨ Suaviza o desaparecimento da mensagem */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.6s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
