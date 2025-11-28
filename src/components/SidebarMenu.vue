<template>
  <aside class="w-64 bg-[#093F87] text-white min-h-screen flex flex-col">
    <div class="p-6 text-2xl font-bold border-b border-blue-800">E-Jagua</div>

    <nav class="flex-1 p-4 space-y-2">
      <RouterLink
        to="/dashboard"
        class="block py-2 px-4 rounded-lg hover:bg-blue-800 transition"
        active-class="bg-blue-900"
      >
        🏠 Dashboard
      </RouterLink>

      <RouterLink
        to="/users"
        class="block py-2 px-4 rounded-lg hover:bg-blue-800 transition"
        active-class="bg-blue-900"
      >
        👥 Usuários
      </RouterLink>

      <RouterLink
        to="/reports"
        class="block py-2 px-4 rounded-lg hover:bg-blue-800 transition"
        active-class="bg-blue-900"
      >
        📊 Relatórios
      </RouterLink>

      <RouterLink
        to="/settings"
        class="block py-2 px-4 rounded-lg hover:bg-blue-800 transition"
        active-class="bg-blue-900"
      >
        ⚙️ Configurações
      </RouterLink>
    </nav>

    <div class="p-4 border-t border-blue-800">
      <button @click="logout" class="w-full bg-red-600 hover:bg-red-700 py-2 rounded-lg transition">
        Sair
      </button>
    </div>
  </aside>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}
</script>
