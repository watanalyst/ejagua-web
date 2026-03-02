<template>
  <div
    class="group relative flex items-center w-full gap-3 py-2.5 px-4 rounded-lg transition-all duration-200 cursor-pointer"
    :class="[
      active
        ? 'bg-white/15 text-white'
        : 'text-gray-300 hover:bg-white/10 hover:text-white',
    ]"
    @click="$emit('click')"
  >
    <!-- Indicador ativo (barra lateral esquerda) -->
    <div
      v-if="active"
      class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
      style="background: #1565C0; box-shadow: 0 0 8px rgba(21,101,192,0.5)"
    ></div>

    <!-- Ícone -->
    <component
      :is="icon"
      class="w-5 h-5 flex-shrink-0 transition-colors duration-200"
      :class="active ? 'text-white' : 'text-gray-400 group-hover:text-white'"
    />

    <!-- Label (sidebar expandida) -->
    <span
      v-if="sidebarOpen"
      class="text-sm font-medium tracking-wide leading-none mt-[1px]"
    >
      {{ label }}
    </span>

    <!-- Tooltip (sidebar colapsada) -->
    <span
      v-else
      class="absolute left-full ml-3 whitespace-nowrap text-white text-xs py-1.5 px-3 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 z-50 pointer-events-none"
      style="background: #0A1E44"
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
  active: Boolean,
})
</script>
