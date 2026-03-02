<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Linha de acento full-width — unifica sidebar + navbar -->
    <div
      class="fixed top-0 left-0 right-0 h-[2px] z-50"
      style="background: linear-gradient(to right, #0A1E44, #093F87, #1565C0)"
    ></div>

    <AppSidebar />

    <div
      class="flex flex-col min-h-screen transition-all duration-300"
      :class="sidebarOpen ? 'ml-48' : 'ml-14'"
    >
      <AppNavbar @toggleSidebar="toggleSidebar" />

      <main class="flex-1 p-6 lg:p-8">
        <router-view v-slot="{ Component }">
          <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-2"
            enter-to-class="opacity-100 translate-y-0"
            mode="out-in"
          >
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, provide } from 'vue'
import AppSidebar from './AppSidebar.vue'
import AppNavbar from './AppNavbar.vue'

const sidebarOpen = ref(true)
provide('sidebarOpen', sidebarOpen)

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}
</script>
