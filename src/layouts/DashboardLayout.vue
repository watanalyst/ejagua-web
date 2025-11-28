<template>
  <div class="flex min-h-screen text-gray-800 bg-gray-100/0">
    <!-- Sidebar -->
    <AppSidebar />

    <!-- Conteúdo da direita -->
    <div
      class="flex flex-col flex-1 transition-all duration-300"
      :class="sidebarOpen ? 'ml-48' : 'ml-14'"
    >
      <!-- Navbar -->
      <AppNavbar @toggleSidebar="toggleSidebar" />

      <!-- Conteúdo dinâmico -->
      <main class="flex-1 p-8 bg-gray-50/80 backdrop-blur-[1px]">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, provide } from 'vue'
import AppSidebar from './AppSidebar.vue'
import AppNavbar from './AppNavbar.vue'

// Estado compartilhado do sidebar
const sidebarOpen = ref(true)

// Torna o estado disponível para o AppSidebar via inject()
provide('sidebarOpen', sidebarOpen)

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}
</script>
