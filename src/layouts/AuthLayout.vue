<template>
  <div
    class="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-gray-100 to-gray-200 px-4 py-8 sm:py-0"
  >
    <div
      class="bg-white rounded-2xl shadow-2xl p-8 sm:p-10 w-full max-w-md flex flex-col items-center"
    >
      <!-- Logo -->
      <img src="@/assets/img/logo_ejagua.svg" alt="Logo Ejagua" class="w-20 h-20 mb-4 sm:mb-6" />

      <!-- Título -->
      <h1 class="text-2xl font-semibold text-[#093F87] mb-6">E-Jagua</h1>

      <!-- Formulário -->
      <form @submit.prevent="login" class="w-full space-y-4">
        <div>
          <label for="usuario" class="block text-sm font-medium text-gray-700 mb-1">
            Usuário
          </label>
          <input
            v-model="usuario"
            id="usuario"
            type="text"
            placeholder="Digite seu usuário"
            class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#093F87] focus:outline-none"
          />
        </div>

        <div>
          <label for="senha" class="block text-sm font-medium text-gray-700 mb-1"> Senha </label>
          <input
            v-model="senha"
            id="senha"
            type="password"
            placeholder="Digite sua senha"
            class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#093F87] focus:outline-none"
          />
          <!-- Link de recuperação à direita -->
          <div class="flex justify-end mt-1">
            <RouterLink
              to="/recuperar-senha"
              class="text-xs font-medium text-[#093F87] hover:text-[#0B56B3] hover:underline transition"
            >
              Esqueceu a senha?
            </RouterLink>
          </div>
        </div>

        <!-- Botão -->
        <button
          type="submit"
          class="w-full bg-[#093F87] text-white py-2 rounded-lg font-semibold shadow-md hover:bg-[#0B56B3] focus:ring-2 focus:ring-[#0B56B3] transition-all duration-300"
        >
          Entrar
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const usuario = ref('')
const senha = ref('')

const login = () => {
  console.log('Usuário:', usuario.value)
  console.log('Senha:', senha.value)
}
</script>
