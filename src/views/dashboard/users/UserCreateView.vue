<template>
  <div class="flex justify-center">
    <div class="w-full max-w-lg">
      <div
        class="bg-white rounded-2xl overflow-hidden"
        style="box-shadow: 0 1px 3px rgba(0,0,0,0.04), 0 0 0 1px rgba(0,0,0,0.02)"
      >
        <!-- Barra gradiente superior -->
        <div class="h-1.5" style="background: linear-gradient(to right, #0A1E44, #093F87, #1565C0)"></div>

        <div class="px-8 py-8">
          <!-- Cabeçalho -->
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-bold text-gray-800">Novo Usuário</h2>
            <SecondaryButton @click="router.push('/dashboard/users')">
              <ArrowLeftIcon class="w-4 h-4" />
              Voltar
            </SecondaryButton>
          </div>

          <form @submit.prevent="saveUser" class="space-y-5" novalidate>
            <!-- Perfil -->
            <div>
              <label for="role" class="block text-sm font-medium text-gray-700 mb-1">
                Perfil <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <ShieldCheckIcon class="w-5 h-5" />
                </span>
                <select
                  id="role"
                  v-model="form.role_id"
                  class="input pl-10 appearance-none"
                  :class="erroRole ? 'border-red-400' : 'border-gray-300'"
                  @blur="erroRole = !form.role_id"
                >
                  <option value="">Selecione o perfil...</option>
                  <option v-for="r in roles" :key="r.id" :value="r.id">
                    {{ r.type }}
                  </option>
                </select>
              </div>
              <p v-if="erroRole" class="text-red-500 text-xs mt-2">Selecione um perfil.</p>
            </div>

            <!-- Código (AUTOCOMPLETE) -->
            <div class="relative">
              <label for="supplier_code" class="block text-sm font-medium text-gray-700 mb-1">
                Usuário <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <HashtagIcon class="w-5 h-5" />
                </span>
                <input
                  id="supplier_code"
                  v-model="form.supplier_code"
                  type="text"
                  placeholder="Ex: 1010"
                  class="input pl-10"
                  :class="erroSupplier ? 'border-red-400' : 'border-gray-300'"
                  @input="filterSuppliers"
                  @blur="closeList"
                  @focus="filterSuppliers"
                />
              </div>

              <!-- DROPDOWN AUTOCOMPLETE -->
              <ul
                v-if="showList && filteredSuppliers.length"
                class="absolute z-50 w-full bg-white rounded-xl mt-1 max-h-48 overflow-auto"
                style="border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 12px 48px -8px rgba(0,0,0,0.12)"
              >
                <li
                  v-for="rep in filteredSuppliers"
                  :key="rep.cod_repres"
                  @mousedown.prevent="selectSupplier(rep)"
                  class="px-4 py-2.5 hover:bg-gray-50 cursor-pointer text-sm transition-colors"
                >
                  <span class="font-semibold text-gray-800">{{ rep.cod_repres }}</span>
                  <span class="text-gray-400 mx-1">—</span>
                  <span class="text-gray-600">{{ rep.nom_repres || rep.nom_guerra || rep.raz_social }}</span>
                </li>
              </ul>

              <p v-if="erroSupplier" class="text-red-500 text-xs mt-2">Informe o código.</p>
              <p v-if="nomeNaoEncontrado" class="text-red-500 text-xs mt-2">
                Nenhum representante encontrado para esse código.
              </p>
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

            <!-- Senha -->
            <div>
              <label for="password" class="block text-sm font-medium text-gray-700 mb-1">
                Senha <span class="text-red-500">*</span>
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
                  class="input pl-10 pr-10"
                  :class="erroPassword ? 'border-red-400' : 'border-gray-300'"
                  @blur="erroPassword = !form.password"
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
              <p v-if="erroPassword" class="text-red-500 text-xs mt-2">Digite a senha.</p>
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
              {{ loading ? 'Salvando...' : 'Salvar Usuário' }}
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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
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

const router = useRouter()

const form = ref({
  role_id: '',
  supplier_code: '',
  name: '',
  password: '',
})

/* ERROS */
const erroRole = ref(false)
const erroSupplier = ref(false)
const erroPassword = ref(false)

/* LISTAS */
const roles = ref([])
const suppliers = ref([])
const filteredSuppliers = ref([])

/* EXIBIÇÃO */
const showList = ref(false)
const mostrarSenha = ref(false)
const loading = ref(false)

const mensagemSucesso = ref('')
const mensagemErro = ref('')
const nomeNaoEncontrado = ref(false)

/* ---------- LOAD DATA ---------- */
const loadRoles = async () => {
  const { data } = await api.get('/user/type')
  roles.value = data.data || []
}

const loadSuppliers = async () => {
  const { data } = await api.get('/user/suppliers/not-registered')
  suppliers.value = data.data || []
}

/* -------- AUTOCOMPLETE -------- */
const filterSuppliers = () => {
  const term = form.value.supplier_code.trim()

  if (!term) {
    filteredSuppliers.value = []
    showList.value = false
    return
  }

  filteredSuppliers.value = suppliers.value.filter((rep) =>
    rep.cod_repres.toString().startsWith(term),
  )

  showList.value = filteredSuppliers.value.length > 0
}

const closeList = () => {
  setTimeout(() => {
    showList.value = false
  }, 150)
}

const selectSupplier = (rep) => {
  form.value.supplier_code = rep.cod_repres
  form.value.name = rep.nom_repres || rep.nom_guerra || rep.raz_social
  nomeNaoEncontrado.value = false
  showList.value = false
}

/* ----------- SALVAR ----------- */
const saveUser = async () => {
  mensagemErro.value = ''
  mensagemSucesso.value = ''

  erroRole.value = !form.value.role_id
  erroSupplier.value = !form.value.supplier_code
  erroPassword.value = !form.value.password

  if (erroRole.value || erroSupplier.value || erroPassword.value) {
    mensagemErro.value = 'Preencha todos os campos obrigatórios.'
    return
  }

  if (!form.value.name) {
    mensagemErro.value = 'Código inválido: nenhum representante encontrado.'
    nomeNaoEncontrado.value = true
    return
  }

  loading.value = true

  try {
    await api.post('/auth/register', {
      name: form.value.name,
      password: form.value.password,
      supplier_code: form.value.supplier_code,
      user_type: form.value.role_id,
    })
    mensagemSucesso.value = 'Usuário criado com sucesso!'

    setTimeout(() => router.push('/dashboard/users'), 1000)
  } catch (error) {
    mensagemErro.value = error.response?.data?.message || 'Erro ao salvar usuário.'
  } finally {
    loading.value = false
  }
}

/* ---------- INIT ---------- */
onMounted(() => {
  loadRoles()
  loadSuppliers()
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
