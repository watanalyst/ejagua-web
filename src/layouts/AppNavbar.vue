<template>
  <header
    class="sticky top-0 z-20 bg-white/80 backdrop-blur-sm h-20 flex items-center justify-between px-6 border-b border-gray-200 shadow-sm transition-all"
  >
    <div class="flex items-center gap-4">
      <!-- Botão para abrir/fechar sidebar -->
      <button @click="$emit('toggleSidebar')" class="text-gray-600 hover:text-[#093F87] transition">
        <Bars3Icon class="w-7 h-7" />
      </button>

      <h1 class="text-lg font-semibold text-[#093F87] tracking-wide">Painel de Controle</h1>
    </div>

    <!-- Menu do usuário -->
    <div id="user-menu" class="relative">
      <button
        @click="toggleMenu"
        class="flex items-center gap-2 px-3 py-1.5 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
      >
        <UserIcon class="w-4 h-4" />
        <span class="font-medium text-sm">{{ userName }}</span>

        <ChevronUpIcon v-if="menuOpen" class="w-3 h-3" />
        <ChevronDownIcon v-else class="w-3 h-3" />
      </button>

      <!-- Dropdown -->
      <transition name="fade">
        <div
          v-if="menuOpen"
          class="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden"
        >
          <button
            @click="goChangePassword"
            class="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 text-gray-700"
          >
            <LockClosedIcon class="w-4 h-4" />
            Alterar senha
          </button>

          <button
            @click="logout"
            class="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 text-red-600"
          >
            <ArrowRightOnRectangleIcon class="w-4 h-4" />
            Sair
          </button>
        </div>
      </transition>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

/* Heroicons */
import {
  Bars3Icon,
  UserIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  LockClosedIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const menuOpen = ref(false)
const userName = ref('Usuário')

const toggleMenu = (e) => {
  e.stopPropagation()
  menuOpen.value = !menuOpen.value
}

/* Fecha ao clicar fora */
const handleClickOutside = (event) => {
  const menu = document.getElementById('user-menu')
  if (menu && !menu.contains(event.target)) {
    menuOpen.value = false
  }
}

/* Fecha ao apertar ESC + remove foco do botão */
const handleKeyPress = (event) => {
  if (event.key === 'Escape') {
    menuOpen.value = false

    // Remove o foco do botão do menu
    const btn = document.querySelector('#user-menu button')
    if (btn) btn.blur()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeyPress)

  const userData = localStorage.getItem('user')
  if (userData) {
    try {
      userName.value = JSON.parse(userData).name || 'Usuário'
    } catch {
      userName.value = 'Usuário'
    }
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeyPress)
})

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}

const goChangePassword = () => {
  router.push('/dashboard/alterar-senha')
  menuOpen.value = false
}
</script>
