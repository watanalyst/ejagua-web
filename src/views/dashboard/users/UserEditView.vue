<template>
  <div class="flex justify-center">
    <div class="w-full max-w-lg">
      <div
        class="bg-white rounded-2xl overflow-hidden"
        style="box-shadow: 0 4px 16px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)"
      >
        <!-- Barra gradiente superior -->
        <div class="h-1.5" style="background: linear-gradient(to right, #0A1E44, #093F87, #1565C0)"></div>

        <!-- Loading -->
        <div v-if="loadingData" class="px-8 py-12">
          <div class="space-y-5">
            <div v-for="n in 4" :key="n" class="space-y-2">
              <div class="animate-pulse h-4 w-24 bg-gray-100 rounded"></div>
              <div class="animate-pulse h-10 bg-gray-100 rounded-lg"></div>
            </div>
          </div>
        </div>

        <div v-else class="px-8 py-8">
          <!-- Cabeçalho -->
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-bold text-gray-800">Editar Usuário</h2>
            <SecondaryButton @click="router.push('/dashboard/users')">
              <ArrowLeftIcon class="w-4 h-4" />
              Voltar
            </SecondaryButton>
          </div>

          <form @submit.prevent="saveUser" class="space-y-5" novalidate>
            <!-- Código (readonly) -->
            <div>
              <label for="supplier_code" class="block text-sm font-medium text-gray-700 mb-1">
                Usuário
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <HashtagIcon class="w-5 h-5" />
                </span>
                <input
                  id="supplier_code"
                  v-model="form.supplier_code"
                  type="text"
                  class="input pl-10 bg-gray-50 text-gray-500 cursor-not-allowed border-gray-300"
                  readonly
                />
              </div>
            </div>

            <!-- Nome (readonly) -->
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700 mb-1">Nome</label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <UserIcon class="w-5 h-5" />
                </span>
                <input
                  id="name"
                  v-model="form.name"
                  type="text"
                  class="input pl-10 bg-gray-50 text-gray-500 cursor-not-allowed border-gray-300"
                  readonly
                />
              </div>
            </div>

            <!-- Perfil -->
            <div>
              <label for="role" class="block text-sm font-medium text-gray-700 mb-1">
                Perfil <span v-if="!isVendedor" class="text-red-500">*</span>
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <ShieldCheckIcon class="w-5 h-5" />
                </span>
                <select
                  id="role"
                  v-model="form.role_id"
                  class="input pl-10 appearance-none"
                  :class="[
                    erroRole ? 'border-red-400' : 'border-gray-300',
                    isVendedor ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : '',
                  ]"
                  :disabled="isVendedor"
                  @blur="erroRole = !form.role_id"
                >
                  <option value="">Selecione o perfil...</option>
                  <option v-for="r in (isVendedor ? roles : editableRoles)" :key="r.id" :value="r.id">
                    {{ r.type }}
                  </option>
                </select>
              </div>
              <p v-if="erroRole" class="text-red-500 text-xs mt-2">Selecione um perfil.</p>
            </div>

            <!-- Nova Senha (opcional) -->
            <div>
              <label for="password" class="block text-sm font-medium text-gray-700 mb-1">
                Nova Senha
                <span class="text-gray-400 font-normal">(deixe em branco para manter a atual)</span>
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <LockClosedIcon class="w-5 h-5" />
                </span>
                <input
                  id="password"
                  v-model="form.password"
                  :type="mostrarSenha ? 'text' : 'password'"
                  placeholder="••••••••"
                  autocomplete="new-password"
                  class="input pl-10 pr-10 border-gray-300"
                />
                <button
                  type="button"
                  @click="mostrarSenha = !mostrarSenha"
                  class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 transition-colors"
                  tabindex="-1"
                >
                  <EyeIcon v-if="!mostrarSenha" class="w-5 h-5" />
                  <EyeSlashIcon v-else class="w-5 h-5" />
                </button>
              </div>
            </div>

            <!-- Botão -->
            <button
              type="submit"
              :disabled="loading"
              class="btn-primary flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                v-if="loading"
                class="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              {{ loading ? 'Salvando...' : 'Salvar Alterações' }}
            </button>

            <!-- Mensagens -->
            <transition name="fade">
              <p v-if="mensagemSucesso" class="text-green-600 text-sm text-center font-medium">
                {{ mensagemSucesso }}
              </p>
            </transition>
            <transition name="fade">
              <p v-if="mensagemErro" class="text-red-500 text-sm text-center font-medium">
                {{ mensagemErro }}
              </p>
            </transition>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/services/api'
import { SecondaryButton } from '@jagua/ui'
import {
  ShieldCheckIcon,
  HashtagIcon,
  UserIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowLeftIcon,
} from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()

const form = ref({
  role_id: '',
  supplier_code: '',
  name: '',
  password: '',
})

/* ERROS */
const erroRole = ref(false)

/* LISTAS */
const roles = ref([])
const originalRoleId = ref('')

const isVendedor = computed(() => {
  const role = roles.value.find((r) => r.id === Number(originalRoleId.value))
  return role?.type?.toLowerCase() === 'vendedor'
})

const editableRoles = computed(() => {
  return roles.value.filter((r) => r.type?.toLowerCase() !== 'vendedor')
})

/* EXIBIÇÃO */
const mostrarSenha = ref(false)
const loading = ref(false)
const loadingData = ref(true)

const mensagemSucesso = ref('')
const mensagemErro = ref('')

/* ---------- LOAD DATA ---------- */
const loadRoles = async () => {
  const { data } = await api.get('/user/type')
  roles.value = data.data || []
}

/* ----------- SALVAR ----------- */
const saveUser = async () => {
  mensagemErro.value = ''
  mensagemSucesso.value = ''

  erroRole.value = !isVendedor.value && !form.value.role_id

  if (erroRole.value) {
    mensagemErro.value = 'Preencha todos os campos obrigatórios.'
    return
  }

  loading.value = true

  try {
    const userId = route.params.id
    const payload = {}

    if (!isVendedor.value) {
      payload.user_type = form.value.role_id
    }

    if (form.value.password) {
      payload.password = form.value.password
    }

    await api.put(`/user/${userId}`, payload)
    mensagemSucesso.value = 'Usuário atualizado com sucesso!'

    setTimeout(() => router.push({ name: 'users', query: { updated_id: userId } }), 1000)
  } catch (error) {
    if (error.response?.status === 404 || error.response?.status === 405) {
      mensagemErro.value = 'Endpoint de atualização ainda não disponível no servidor.'
    } else {
      mensagemErro.value = error.response?.data?.message || 'Erro ao atualizar usuário.'
    }
  } finally {
    loading.value = false
  }
}

/* ---------- INIT ---------- */
onMounted(async () => {
  try {
    await loadRoles()

    // Dados vêm da query da rota (passados pela lista de usuários)
    form.value.supplier_code = route.query.code || ''
    form.value.name = route.query.name || ''
    form.value.role_id = route.query.role ? Number(route.query.role) : ''
    originalRoleId.value = form.value.role_id
  } catch {
    mensagemErro.value = 'Erro ao carregar dados.'
  } finally {
    loadingData.value = false
  }
})
</script>

<style scoped>
.input {
  @apply w-full border rounded-lg py-2.5 text-sm transition-all duration-200 focus:bg-blue-50/50 focus:outline-none;
  padding-right: 2.5rem;
}

input:focus,
select:focus {
  border-color: #093F87;
  box-shadow: 0 0 0 3px rgba(9, 63, 135, 0.1);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.btn-primary {
  background: linear-gradient(135deg, #093F87 0%, #0B56B3 100%);
  box-shadow: 0 4px 14px 0 rgba(9, 63, 135, 0.35);
}

.btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #0B56B3 0%, #1565C0 100%);
  box-shadow: 0 6px 20px 0 rgba(9, 63, 135, 0.45);
  transform: translateY(-1px);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 2px 8px 0 rgba(9, 63, 135, 0.3);
}
</style>
