<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[9999] flex items-start justify-center pt-[18vh] p-4"
      >
        <!-- Overlay -->
        <div class="absolute inset-0 bg-gray-900/50" @click="onCancel" />

        <!-- Modal -->
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-[420px] overflow-hidden animate-enter">
          <!-- Barra de acento vermelha -->
          <div class="h-1" style="background: linear-gradient(to right, #dc2626, #ef4444, #f87171)"></div>

          <div class="p-6">
            <!-- Ícone + Título -->
            <div class="flex items-start gap-4">
              <div class="flex-shrink-0 w-11 h-11 rounded-full bg-red-50 flex items-center justify-center ring-4 ring-red-50">
                <ExclamationTriangleIcon class="w-6 h-6 text-red-500" />
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="text-lg font-bold text-gray-900">Confirmar exclusão</h3>
                <p class="text-[15px] text-gray-600 mt-1.5 leading-relaxed">
                  Tem certeza que deseja excluir o usuário:
                  <br />
                  <span class="font-semibold text-gray-900">{{ user?.supplier_code }} – {{ user?.name }}</span>?
                </p>
              </div>
            </div>

            <!-- Aviso -->
            <div class="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2">
              <InformationCircleIcon class="w-4 h-4 text-red-400 flex-shrink-0" />
              <p class="text-sm text-red-600 whitespace-nowrap">
                Esta ação é permanente e irreversível.
              </p>
            </div>

            <!-- Botões -->
            <div class="flex justify-end gap-3 mt-6">
              <button
                @click="onCancel"
                class="px-5 py-2.5 rounded-lg border border-gray-200 bg-white text-[15px] font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:border-gray-300 hover:-translate-y-px hover:shadow-md active:translate-y-0 active:shadow-sm transition-all duration-200"
              >
                Cancelar
              </button>

              <button
                @click="onConfirm"
                class="px-5 py-2.5 rounded-lg text-[15px] font-semibold text-white shadow-[0_4px_14px_0_rgba(220,38,38,0.35)] hover:-translate-y-px hover:shadow-[0_6px_20px_0_rgba(220,38,38,0.5)] hover:brightness-110 active:translate-y-0 active:shadow-[0_2px_8px_0_rgba(220,38,38,0.3)] transition-all duration-200"
                style="background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%)"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { ExclamationTriangleIcon, InformationCircleIcon } from '@heroicons/vue/24/outline'

const emit = defineEmits(['update:modelValue', 'confirm'])

const { modelValue, user } = defineProps({
  modelValue: { type: Boolean, default: false },
  user: { type: Object, default: null },
})

const onCancel = () => emit('update:modelValue', false)
const onConfirm = () => emit('confirm')

const handleEsc = (e) => {
  if (e.key === 'Escape') onCancel()
}

onMounted(() => window.addEventListener('keydown', handleEsc))
onBeforeUnmount(() => window.removeEventListener('keydown', handleEsc))
</script>

<style scoped>
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .animate-enter,
.modal-leave-to .animate-enter {
  transform: scale(0.95) translateY(8px);
}

.modal-enter-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .animate-enter {
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-leave-active {
  transition: opacity 0.15s ease;
}

.modal-leave-active .animate-enter {
  transition: transform 0.15s ease;
}
</style>
