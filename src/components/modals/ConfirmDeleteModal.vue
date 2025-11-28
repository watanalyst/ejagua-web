<template>
  <Teleport to="body">
    <Transition name="fade-scale">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      >
        <!-- Modal -->
        <div class="bg-white rounded-xl shadow-2xl w-[380px] p-6 animate-enter">
          <!-- Título -->
          <h2 class="text-xl font-semibold text-gray-800">Confirmar exclusão</h2>

          <!-- Mensagem -->
          <p class="text-gray-600 text-sm mt-3 leading-relaxed">
            Tem certeza que deseja excluir o usuário
            <br />
            <span class="font-semibold text-gray-900 whitespace-nowrap">
              {{ user?.supplier_code }} – {{ user?.name }}
            </span>
            ?
          </p>

          <p class="text-gray-500 text-xs mt-1">
            Esta ação é permanente e não poderá ser desfeita.
          </p>

          <!-- Botões -->
          <div class="flex justify-end gap-3 mt-6">
            <button
              @click="onCancel"
              class="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition text-sm font-medium"
            >
              Cancelar
            </button>

            <button
              @click="onConfirm"
              class="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition text-sm font-semibold shadow-sm"
            >
              Excluir
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'

const emit = defineEmits(['update:modelValue', 'confirm'])

const { modelValue, user } = defineProps({
  modelValue: { type: Boolean, default: false },
  user: { type: Object, default: null },
})

// Fechar modal
const onCancel = () => emit('update:modelValue', false)
const onConfirm = () => emit('confirm')

// Fechar com ESC
const handleEsc = (e) => {
  if (e.key === 'Escape') onCancel()
}

onMounted(() => window.addEventListener('keydown', handleEsc))
onBeforeUnmount(() => window.removeEventListener('keydown', handleEsc))
</script>

<style scoped>
.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 0.2s ease;
}

.animate-enter {
  animation: modalFadeIn 0.25s ease;
}

@keyframes modalFadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
