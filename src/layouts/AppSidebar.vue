<template>
  <aside
    :class="[
      'bg-[#0A1E44] text-white flex flex-col fixed inset-y-0 left-0 transition-all duration-300 z-30 shadow-[4px_0_6px_-2px_rgba(0,0,0,0.08)]',
      sidebarOpen ? 'w-48' : 'w-14',
    ]"
  >
    <!-- Logo -->
    <div class="flex items-center justify-center h-20 border-b border-[#12336B]/40 px-2">
      <div
        class="group cursor-pointer flex justify-center items-center"
        @click="router.push('/dashboard')"
      >
        <img
          src="@/assets/img/logo_ejagua.svg"
          alt="Logo Ejaguá"
          class="transition-all duration-300 group-hover:opacity-90"
          :class="[sidebarOpen ? 'w-14 h-15' : 'w-10 h-12']"
        />
      </div>
    </div>

    <!-- Navegação -->
    <nav class="flex-1 py-6 flex flex-col space-y-1">
      <SidebarItem
        label="Painel"
        :icon="ChartBarIcon"
        @click="router.push('/dashboard')"
        :sidebarOpen="sidebarOpen"
      />

      <SidebarItem
        label="Usuários"
        :icon="UsersIcon"
        @click="router.push('/dashboard/users')"
        :sidebarOpen="sidebarOpen"
      />
    </nav>
  </aside>
</template>

<script setup>
import { inject } from 'vue'
import { useRouter } from 'vue-router'
import SidebarItem from './components/SidebarItem.vue'

/* Heroicons */
import { ChartBarIcon, UsersIcon } from '@heroicons/vue/24/outline'

const router = useRouter()
const sidebarOpen = inject('sidebarOpen')
</script>
