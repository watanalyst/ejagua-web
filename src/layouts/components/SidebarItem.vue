<template>
  <div
    class="group relative flex items-center w-full gap-3 py-2 px-4 rounded-md hover:bg-white/10 transition cursor-pointer"
    @click="$emit('click')"
  >
    <!-- Ícone como componente -->
    <component :is="icon" class="w-5 h-5 text-gray-200 group-hover:text-white flex-shrink-0" />

    <span v-if="sidebarOpen" class="text-sm font-medium tracking-wide leading-none mt-[1px]">
      {{ label }}
    </span>

    <span
      v-else
      class="absolute left-full ml-2 whitespace-nowrap bg-gray-700/90 text-white text-xs py-1 px-2 rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-all duration-200 z-50"
    >
      {{ label }}
    </span>
  </div>
</template>

<script setup>
defineProps({
  label: String,
  icon: Object,
  sidebarOpen: Boolean,
})
</script>
