<template>
  <header
    class="sticky top-[2px] z-20 bg-white transition-all h-14 flex items-center justify-between px-6"
    style="box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)"
  >
    <div class="flex items-center gap-4">
      <!-- Toggle sidebar -->
      <button
        @click="$emit('toggleSidebar')"
        class="p-2 rounded-lg text-gray-400 hover:text-[#093F87] hover:bg-gray-100/80 transition-all duration-200"
      >
        <Bars3Icon class="w-5 h-5" />
      </button>

      <!-- Divisor vertical -->
      <div class="h-6 w-px bg-gray-200"></div>

      <!-- Título dinâmico + breadcrumb -->
      <div class="flex flex-col">
        <div v-if="route.meta?.parent" class="flex items-center gap-1 text-xs text-gray-400 mb-0.5">
          <RouterLink
            :to="{ name: route.meta.parent.name }"
            class="hover:text-gray-600 transition-colors"
          >
            {{ route.meta.parent.title }}
          </RouterLink>
          <ChevronRightIcon class="w-3 h-3" />
          <span class="text-gray-600 font-medium">{{ route.meta.title }}</span>
        </div>
        <h1 class="text-base font-semibold text-gray-800">
          {{ route.meta?.title || 'Painel de Controle' }}
        </h1>
      </div>
    </div>

    <!-- Menu do usuário -->
    <div id="user-menu" class="relative">
      <button
        @click="toggleMenu"
        class="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-xl border border-transparent hover:border-gray-200 hover:bg-gray-50/80 transition-all duration-200"
      >
        <!-- Avatar com iniciais -->
        <div
          class="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-sm"
          style="background: linear-gradient(135deg, #0A1E44, #093F87)"
        >
          {{ userInitials }}
        </div>
        <div class="text-left hidden sm:block">
          <span class="font-semibold text-sm text-gray-800 block leading-tight">{{ userName }}</span>
          <span class="text-[11px] text-gray-400 block leading-tight">{{ userRole }}</span>
        </div>
        <ChevronDownIcon
          class="w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ml-1"
          :class="{ 'rotate-180': menuOpen }"
        />
      </button>

      <!-- Dropdown -->
      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-1 scale-95"
        enter-to-class="opacity-100 translate-y-0 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0 scale-100"
        leave-to-class="opacity-0 -translate-y-1 scale-95"
      >
        <div
          v-if="menuOpen"
          class="absolute right-0 mt-2 w-52 bg-white rounded-xl z-50 overflow-hidden"
          style="border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 12px 48px -8px rgba(0,0,0,0.12)"
        >
          <!-- Header do dropdown -->
          <div class="flex items-center gap-3 px-4 py-3" style="background: #f8fafc; border-bottom: 1px solid rgba(0,0,0,0.04)">
            <div
              class="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
              style="background: linear-gradient(135deg, #0A1E44, #093F87)"
            >
              {{ userInitials }}
            </div>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-gray-800 truncate">{{ userName }}</p>
              <p class="text-xs text-gray-400 mt-0.5">{{ userRole }}</p>
            </div>
          </div>

          <div class="py-1">
            <button
              @click="goChangePassword"
              class="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-3 text-gray-600 transition-colors"
            >
              <LockClosedIcon class="w-4 h-4 text-gray-400" />
              Alterar senha
            </button>

            <div class="mx-3 border-t border-gray-100"></div>

            <button
              @click="logout"
              class="w-full text-left px-4 py-2.5 text-sm hover:bg-red-50 flex items-center gap-3 text-red-500 transition-colors"
            >
              <ArrowRightOnRectangleIcon class="w-4 h-4" />
              Sair
            </button>
          </div>
        </div>
      </transition>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  Bars3Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  LockClosedIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/vue/24/outline'
import { getUserRaw, clearAuth } from '@/services/storage'

const router = useRouter()
const route = useRoute()
const menuOpen = ref(false)
const userName = ref('Usuário')
const userRole = ref('Administrador')

const userInitials = computed(() => {
  const parts = userName.value.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return userName.value.substring(0, 2).toUpperCase()
})

const toggleMenu = (e) => {
  e.stopPropagation()
  menuOpen.value = !menuOpen.value
}

const handleClickOutside = (event) => {
  const menu = document.getElementById('user-menu')
  if (menu && !menu.contains(event.target)) {
    menuOpen.value = false
  }
}

const handleKeyPress = (event) => {
  if (event.key === 'Escape') {
    menuOpen.value = false
    const btn = document.querySelector('#user-menu button')
    if (btn) btn.blur()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeyPress)

  const userData = getUserRaw()
  if (userData) {
    try {
      const user = JSON.parse(userData)
      userName.value = user.name || 'Usuário'
      userRole.value = user.role || user.user_type || 'Administrador'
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
  clearAuth()
  router.push('/login')
}

const goChangePassword = () => {
  router.push('/dashboard/change-password')
  menuOpen.value = false
}
</script>
