<template>
  <div class="space-y-6">
    <!-- Banner de boas-vindas -->
    <div
      class="relative overflow-hidden rounded-2xl banner-enter"
      style="background: linear-gradient(135deg, #0A1E44 0%, #093F87 60%, #0B56B3 100%)"
    >
      <div class="relative z-10 px-6 py-4 flex items-center justify-between">
        <p class="text-lg font-bold text-white tracking-tight">
          <span class="text-sm font-medium" style="color: rgba(255,255,255,0.7)">{{ greeting }}</span>
          {{ userName }}
        </p>

        <!-- Data e hora -->
        <div class="hidden md:flex items-center gap-3 text-white">
          <p class="text-lg font-bold tracking-tight">{{ currentTime }}</p>
          <span style="color: rgba(255,255,255,0.3)">|</span>
          <p class="text-sm" style="color: rgba(255,255,255,0.6)">{{ currentDate }}</p>
        </div>
      </div>
    </div>

    <!-- Cards de estatísticas -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="(stat, i) in stats"
        :key="stat.label"
        class="relative overflow-hidden bg-white rounded-xl transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 stat-card group"
        :style="{ animationDelay: (i * 80) + 'ms', boxShadow: '0 4px 16px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)' }"
      >
        <!-- Barra de acento superior colorida -->
        <div class="h-1 w-full" :style="{ background: stat.accentGradient }"></div>

        <div class="p-5">
          <div class="flex items-start justify-between mb-4">
            <div
              class="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
              :style="{ background: stat.bgColor }"
            >
              <component :is="stat.icon" class="w-6 h-6" :style="{ color: stat.iconColor }" />
            </div>
            <span
              v-if="stat.badge"
              class="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full"
              :class="stat.badgeClass"
            >
              <span class="w-1.5 h-1.5 rounded-full animate-pulse" :class="stat.dotClass"></span>
              {{ stat.badge }}
            </span>
          </div>
          <p class="text-3xl font-extrabold text-gray-900 tracking-tight">{{ stat.value }}</p>
          <p class="text-sm text-gray-500 mt-1.5 font-medium">{{ stat.label }}</p>
        </div>
      </div>
    </div>

    <!-- Ações rápidas -->
    <div>
      <h2 class="text-base font-semibold text-gray-800 mb-3">Ações Rápidas</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <button
          v-for="action in quickActions"
          :key="action.label"
          @click="router.push(action.route)"
          class="relative flex items-center gap-4 p-5 bg-white rounded-xl text-left transition-all duration-200 hover:shadow-lg group action-card"
          :style="{ boxShadow: '0 4px 16px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)' }"
        >
          <!-- Borda lateral colorida -->
          <div
            class="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            :style="{ background: action.iconColor }"
          ></div>

          <div
            class="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200 group-hover:scale-105"
            :style="{ background: action.bgColor }"
          >
            <component :is="action.icon" class="w-5 h-5" :style="{ color: action.iconColor }" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-semibold text-gray-800 text-sm">{{ action.label }}</p>
            <p class="text-xs text-gray-400 mt-0.5">{{ action.description }}</p>
          </div>
          <ChevronRightIcon
            class="w-4 h-4 text-gray-300 flex-shrink-0 transition-all duration-200 group-hover:text-gray-500 group-hover:translate-x-0.5"
          />
        </button>
      </div>
    </div>

    <!-- Informações do sistema -->
    <div
      class="bg-white rounded-xl p-6"
      style="box-shadow: 0 4px 16px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)"
    >
      <h2 class="text-base font-semibold text-gray-800 mb-5">Informações do Sistema</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div
          v-for="info in systemInfo"
          :key="info.label"
          class="flex items-center gap-4 p-4 rounded-xl"
          style="background: #f8fafc"
        >
          <div
            class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            :style="{ background: info.bgColor }"
          >
            <component :is="info.icon" class="w-5 h-5" :style="{ color: info.iconColor }" />
          </div>
          <div>
            <p class="text-[11px] text-gray-400 uppercase tracking-widest font-medium">{{ info.label }}</p>
            <p class="text-sm font-semibold text-gray-800 mt-0.5">{{ info.value }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import {
  UsersIcon,
  UserPlusIcon,
  ChartBarIcon,
  KeyIcon,
  ShieldCheckIcon,
  ClockIcon,
  ServerIcon,
  ChevronRightIcon,
} from '@heroicons/vue/24/outline'
import { getUserRaw } from '@/services/storage'

const router = useRouter()
const userName = ref('Usuário')
const currentTime = ref('')
const currentDate = ref('')
let timeInterval = null

const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  currentDate.value = now.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  // Capitalizar primeira letra
  currentDate.value = currentDate.value.charAt(0).toUpperCase() + currentDate.value.slice(1)
}

onMounted(() => {
  const userData = getUserRaw()
  if (userData) {
    try {
      userName.value = JSON.parse(userData).name || 'Usuário'
    } catch {
      userName.value = 'Usuário'
    }
  }

  updateTime()
  timeInterval = setInterval(updateTime, 30000)
})

onBeforeUnmount(() => {
  if (timeInterval) clearInterval(timeInterval)
})

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia,'
  if (hour < 18) return 'Boa tarde,'
  return 'Boa noite,'
})

const stats = [
  {
    label: 'Usuários Ativos',
    value: '--',
    icon: UsersIcon,
    bgColor: '#eff6ff',
    iconColor: '#093F87',
    accentGradient: 'linear-gradient(to right, #093F87, #1565C0)',
    badge: null,
    badgeClass: '',
    dotClass: '',
  },
  {
    label: 'Novos este Mês',
    value: '--',
    icon: UserPlusIcon,
    bgColor: '#f0fdf4',
    iconColor: '#16a34a',
    accentGradient: 'linear-gradient(to right, #16a34a, #4ade80)',
    badge: null,
    badgeClass: '',
    dotClass: '',
  },
  {
    label: 'Acessos Hoje',
    value: '--',
    icon: ChartBarIcon,
    bgColor: '#fefce8',
    iconColor: '#ca8a04',
    accentGradient: 'linear-gradient(to right, #ca8a04, #facc15)',
    badge: null,
    badgeClass: '',
    dotClass: '',
  },
  {
    label: 'Sistema',
    value: 'Online',
    icon: ShieldCheckIcon,
    bgColor: '#f0fdf4',
    iconColor: '#16a34a',
    accentGradient: 'linear-gradient(to right, #16a34a, #4ade80)',
    badge: 'Operacional',
    badgeClass: 'text-green-700 bg-green-50',
    dotClass: 'bg-green-500',
  },
]

const quickActions = [
  {
    label: 'Gerenciar Usuários',
    description: 'Ver, filtrar e excluir usuários',
    route: '/dashboard/users',
    icon: UsersIcon,
    bgColor: '#eff6ff',
    iconColor: '#093F87',
  },
  {
    label: 'Novo Usuário',
    description: 'Cadastrar um novo representante',
    route: '/dashboard/users/create',
    icon: UserPlusIcon,
    bgColor: '#f0fdf4',
    iconColor: '#16a34a',
  },
  {
    label: 'Alterar Senha',
    description: 'Atualizar sua senha de acesso',
    route: '/dashboard/change-password',
    icon: KeyIcon,
    bgColor: '#fefce8',
    iconColor: '#ca8a04',
  },
]

const systemInfo = [
  { label: 'Versão', value: 'v1.0.0', icon: ServerIcon, bgColor: '#eff6ff', iconColor: '#093F87' },
  { label: 'Último Acesso', value: new Date().toLocaleDateString('pt-BR'), icon: ClockIcon, bgColor: '#fefce8', iconColor: '#ca8a04' },
  { label: 'Status', value: 'Operacional', icon: ShieldCheckIcon, bgColor: '#f0fdf4', iconColor: '#16a34a' },
]
</script>

<style scoped>
.banner-enter {
  animation: fadeSlideUp 0.6s ease-out both;
}

.stat-card {
  animation: fadeSlideUp 0.5s ease-out both;
  animation-fill-mode: backwards;
}

.action-card {
  animation: fadeSlideUp 0.4s ease-out 0.3s both;
  animation-fill-mode: backwards;
}

@keyframes fadeSlideUp {
  0% {
    opacity: 0;
    transform: translateY(16px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
