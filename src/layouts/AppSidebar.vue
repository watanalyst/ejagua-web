<template>
  <aside
    :class="[
      'flex flex-col fixed top-[2px] bottom-0 left-0 transition-all duration-300 z-30',
      sidebarOpen ? 'overflow-hidden' : 'overflow-visible',
      sidebarOpen ? 'w-48' : 'w-14',
    ]"
    style="background: linear-gradient(180deg, #0B2245 0%, #0E2952 35%, #0A1E44 70%, #081A3A 100%); border-right: 1px solid rgba(255,255,255,0.06)"
  >
    <!-- Glow overlay (topo) -->
    <div
      class="pointer-events-none absolute inset-0"
      style="background: radial-gradient(ellipse at 50% 0%, rgba(21,101,192,0.12) 0%, transparent 60%)"
    ></div>
    <!-- Side glow (borda direita sutil) -->
    <div
      class="pointer-events-none absolute inset-y-0 right-0 w-px"
      style="background: linear-gradient(180deg, rgba(21,101,192,0.15) 0%, rgba(21,101,192,0.05) 50%, transparent 100%)"
    ></div>

    <!-- Logo — mesma altura do navbar (h-14 = 56px) -->
    <div
      class="relative z-10 flex items-center justify-center h-14 cursor-pointer"
      style="background: linear-gradient(180deg, rgba(21,101,192,0.12) 0%, rgba(9,63,135,0.06) 60%, transparent 100%); box-shadow: inset 0 -1px 0 rgba(255,255,255,0.06), 0 2px 8px rgba(0,0,0,0.2)"
      @click="router.push('/dashboard')"
    >
      <div class="group flex justify-center items-center">
        <img
          src="@/assets/img/logo_ejagua.svg"
          alt="Logo Ejaguá"
          class="transition-all duration-300 group-hover:opacity-90"
          :class="[sidebarOpen ? 'h-[52px]' : 'h-9']"
        />
      </div>
    </div>

    <!-- Navegação -->
    <nav class="flex-1 py-6 flex flex-col space-y-1 px-2">
      <SidebarItem
        label="Painel"
        :icon="ChartBarIcon"
        @click="router.push('/dashboard')"
        :sidebarOpen="sidebarOpen"
        :active="route.name === 'dashboard'"
      />

      <SidebarItem
        label="Usuários"
        :icon="UsersIcon"
        @click="router.push('/dashboard/users')"
        :sidebarOpen="sidebarOpen"
        :active="route.name === 'users' || route.name === 'user-create'"
      />

      <SidebarItem
        label="Clientes"
        :icon="BuildingOfficeIcon"
        @click="router.push('/dashboard/customers')"
        :sidebarOpen="sidebarOpen"
        :active="route.name === 'customers'"
      />
    </nav>

    <!-- Rodapé com versão -->
    <div
      v-if="sidebarOpen"
      class="px-4 py-3 text-center"
      style="border-top: 1px solid rgba(255,255,255,0.08)"
    >
      <span class="text-[10px] tracking-wider uppercase" style="color: rgba(255,255,255,0.2)">
        E-Jaguá v1.0
      </span>
    </div>
  </aside>
</template>

<script setup>
import { inject } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import SidebarItem from './components/SidebarItem.vue'
import { ChartBarIcon, UsersIcon, BuildingOfficeIcon } from '@heroicons/vue/24/outline'

const router = useRouter()
const route = useRoute()
const sidebarOpen = inject('sidebarOpen')
</script>
