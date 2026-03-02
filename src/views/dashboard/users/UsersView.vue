<template>
  <div class="space-y-6">
    <!-- Toast -->
    <transition name="toast">
      <div
        v-if="toastMessage"
        class="fixed top-16 right-6 z-50 flex items-center gap-3 bg-white rounded-xl px-5 py-3.5"
        style="box-shadow: 0 12px 48px -8px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.04)"
      >
        <div
          class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style="background: #f0fdf4"
        >
          <CheckCircleIcon class="w-5 h-5" style="color: #16a34a" />
        </div>
        <span class="text-sm font-medium text-gray-800">{{ toastMessage }}</span>
      </div>
    </transition>

    <!-- Card único -->
    <div
      class="overflow-hidden rounded-2xl bg-white"
      style="box-shadow: 0 4px 16px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)"
    >
      <div class="h-1.5" style="background: linear-gradient(to right, #0A1E44, #093F87, #1565C0)"></div>

      <div class="p-6">
        <!-- Título + Busca + Filtro + Ação -->
        <div class="flex items-center gap-3 mb-5">
          <h2 class="text-xl font-bold text-gray-900 shrink-0">Usuários</h2>

          <div class="relative ml-auto max-w-sm w-full">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <MagnifyingGlassIcon class="w-4 h-4" />
            </span>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Buscar por nome ou código..."
              class="input-search w-full pl-9 pr-3"
              @input="onSearchChange"
            />
          </div>

          <select
            v-model="filters.user_type"
            class="input-filter shrink-0"
            @change="applyFilters"
          >
            <option value="">Todos os perfis</option>
            <option v-for="r in roles" :key="r.id" :value="r.id">
              {{ r.type }}
            </option>
          </select>

          <SuccessButton @click="handleExport" class="shrink-0">
            <ArrowDownTrayIcon class="w-4 h-4" />
            Exportar Excel
          </SuccessButton>

          <PrimaryButton @click="router.push('/dashboard/users/create')" class="shrink-0">
            <UserPlusIcon class="w-4 h-4" />
            Novo Usuário
          </PrimaryButton>
        </div>

        <!-- Chip de filtro ativo -->
        <div v-if="hasActiveFilters" class="flex items-center gap-2 mb-4">
          <span
            v-if="filters.user_type"
            class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold bg-blue-50 text-blue-700 ring-1 ring-blue-600/20"
          >
            {{ activeFilterLabel }}
            <button
              @click="clearTypeFilter"
              class="ml-0.5 rounded-full p-0.5 hover:bg-blue-200/50 transition"
            >
              <XMarkIcon class="w-3 h-3" />
            </button>
          </span>

          <button
            @click="resetFilters"
            class="text-xs text-gray-400 hover:text-gray-600 transition-colors ml-auto"
          >
            Limpar filtros
          </button>
        </div>

        <!-- Tabela -->
        <div class="overflow-x-auto">
          <div v-if="loading" class="space-y-3 py-4">
            <div v-for="n in 5" :key="n" class="animate-pulse h-5 bg-gray-100 rounded-lg"></div>
          </div>

          <table v-else class="min-w-full text-[15px]">
            <thead>
              <tr class="border-b border-gray-100" style="background: rgba(248,250,252,0.8)">
                <th class="th cursor-pointer select-none" @click="changeSort('supplier_code')">
                  <div class="flex items-center gap-1">
                    Código
                    <ChevronUpIcon
                      v-if="sortBy === 'supplier_code' && sortDir === 'asc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                    <ChevronDownIcon
                      v-if="sortBy === 'supplier_code' && sortDir === 'desc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                  </div>
                </th>

                <th class="th cursor-pointer select-none" @click="changeSort('name')">
                  <div class="flex items-center gap-1">
                    Nome
                    <ChevronUpIcon v-if="sortBy === 'name' && sortDir === 'asc'" class="w-3.5 h-3.5 text-gray-400" />
                    <ChevronDownIcon v-if="sortBy === 'name' && sortDir === 'desc'" class="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>

                <th class="th cursor-pointer select-none" @click="changeSort('roleName')">
                  <div class="flex items-center gap-1">
                    Perfil
                    <ChevronUpIcon v-if="sortBy === 'roleName' && sortDir === 'asc'" class="w-3.5 h-3.5 text-gray-400" />
                    <ChevronDownIcon v-if="sortBy === 'roleName' && sortDir === 'desc'" class="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>

                <th class="px-4 py-3 text-center text-sm font-semibold text-gray-600 w-28">Ações</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="user in paginatedUsers"
                :key="user.id"
                class="border-b border-gray-50 last:border-0 transition-colors"
                :class="user.id === highlightId ? 'bg-blue-50 animate-rowHighlight' : 'hover:bg-gray-50/50'"
              >
                <td class="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{{ user.supplier_code }}</td>
                <td class="px-4 py-3 text-gray-700 whitespace-nowrap">{{ user.name }}</td>
                <td class="px-4 py-3">
                  <span
                    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1"
                    :class="roleBadgeClass(user.roleName)"
                  >
                    {{ user.roleName }}
                  </span>
                </td>
                <td class="px-4 py-3 text-center">
                  <div class="flex items-center justify-center gap-1">
                    <button
                      @click="router.push({ name: 'user-edit', params: { id: user.id }, query: { code: user.supplier_code, name: user.name, role: user.user_type_id } })"
                      class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200"
                      title="Editar usuário"
                    >
                      <PencilSquareIcon class="w-[18px] h-[18px]" />
                    </button>
                    <button
                      @click="openDelete(user)"
                      class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
                      title="Excluir usuário"
                    >
                      <TrashIcon class="w-[18px] h-[18px]" />
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="!loading && paginatedUsers.length === 0">
                <td colspan="4" class="px-4 py-12 text-center text-gray-400">
                  {{ searchQuery ? 'Nenhum usuário encontrado para a busca.' : 'Nenhum usuário cadastrado.' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Paginação -->
        <div
          v-if="!loading && totalItems > 0"
          class="mt-5 flex flex-wrap gap-2"
          style="border-top: 1px solid rgba(0,0,0,0.04); padding-top: 1rem"
        >
          <template v-for="(link, idx) in paginationLinks" :key="idx">
            <button
              v-if="link.page !== null"
              @click="goToPage(link.page)"
              class="rounded-lg border px-3 py-1.5 text-sm font-medium transition"
              :class="link.active
                ? 'pg-active text-white border-transparent'
                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'"
              v-html="link.label"
            />
            <span
              v-else
              class="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-300"
              v-html="link.label"
            />
          </template>
        </div>
      </div>
    </div>

    <!-- MODAL DE CONFIRMAÇÃO -->
    <ConfirmDeleteModal v-model="showDeleteModal" :user="selectedUser" @confirm="confirmDelete" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/services/api'
import { exportToExcel } from '@/utils/exportExcel'

import { SuccessButton, PrimaryButton } from '@jagua/ui'
import {
  ChevronUpIcon,
  ChevronDownIcon,
  TrashIcon,
  PencilSquareIcon,
  UserPlusIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  CheckCircleIcon,
  ArrowDownTrayIcon,
} from '@heroicons/vue/24/outline'

import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal.vue'

const route = useRoute()
const router = useRouter()

// Modal de exclusão
const showDeleteModal = ref(false)
const selectedUser = ref(null)

const openDelete = (user) => {
  selectedUser.value = user
  showDeleteModal.value = true
}

const confirmDelete = async () => {
  await api.delete(`/user/${selectedUser.value.id}`)
  showDeleteModal.value = false
  await loadUsers()
}

// Busca e Filtros
const searchQuery = ref('')
const filters = ref({ user_type: '' })

// Dados
const roles = ref([])
const allUsers = ref([])
const loading = ref(true)
const toastMessage = ref('')
const highlightId = ref(null)

// Ordenação
const sortBy = ref('supplier_code')
const sortDir = ref('asc')

// Paginação
const currentPage = ref(1)
const perPage = ref(20)

const getRoleName = (id) => {
  const r = roles.value.find((role) => role.id === id)
  return r ? r.type : ''
}

const activeFilterLabel = computed(() => {
  if (!filters.value.user_type) return ''
  const r = roles.value.find((role) => role.id === Number(filters.value.user_type))
  return r ? r.type : ''
})

const hasActiveFilters = computed(() => !!filters.value.user_type || !!searchQuery.value)

const roleBadgeClass = (roleName) => {
  const name = roleName?.toLowerCase() || ''
  if (name === 'vendedor') return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
  if (name === 'diretor') return 'bg-purple-50 text-purple-700 ring-purple-600/20'
  if (name === 'supervisor') return 'bg-amber-50 text-amber-700 ring-amber-600/20'
  if (name === 'coordenador') return 'bg-sky-50 text-sky-700 ring-sky-600/20'
  if (name === 'gerente filial') return 'bg-indigo-50 text-indigo-700 ring-indigo-600/20'
  if (name === 'administrador') return 'bg-red-50 text-red-700 ring-red-600/20'
  return 'bg-blue-50 text-blue-700 ring-blue-600/20'
}

const loadRoles = async () => {
  const { data } = await api.get('/user/type')
  roles.value = data.data || []
}

const loadUsers = async () => {
  loading.value = true
  const { data } = await api.get('/user')
  const lista = data.data || []

  allUsers.value = lista.map((u) => ({
    ...u,
    roleName: getRoleName(u.user_type_id),
  }))

  loading.value = false
  applyFilters()
}

// FILTROS
const filteredUsers = ref([])

const applyFilters = () => {
  let list = [...allUsers.value]

  if (searchQuery.value) {
    const term = searchQuery.value.toLowerCase()
    list = list.filter(
      (u) =>
        u.name?.toLowerCase().includes(term) ||
        u.supplier_code?.toString().includes(term),
    )
  }

  if (filters.value.user_type) {
    const typeId = Number(filters.value.user_type)
    list = list.filter((u) => u.user_type_id === typeId)
  }

  list.sort((a, b) => {
    const A = a[sortBy.value] ?? ''
    const B = b[sortBy.value] ?? ''

    if (A < B) return sortDir.value === 'asc' ? -1 : 1
    if (A > B) return sortDir.value === 'asc' ? 1 : -1
    return 0
  })

  filteredUsers.value = list
  currentPage.value = 1
}

let debounceTimer = null
const onSearchChange = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    applyFilters()
  }, 300)
}

const clearTypeFilter = () => {
  filters.value.user_type = ''
  applyFilters()
}

const resetFilters = () => {
  searchQuery.value = ''
  filters.value = { user_type: '' }
  applyFilters()
}

const changeSort = (field) => {
  if (sortBy.value === field) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = field
    sortDir.value = 'asc'
  }
  applyFilters()
}

// Paginação
const totalItems = computed(() => filteredUsers.value.length)
const totalPages = computed(() => Math.ceil(totalItems.value / perPage.value))

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * perPage.value
  return filteredUsers.value.slice(start, start + perPage.value)
})

const paginationLinks = computed(() => {
  const links = []

  // Anterior
  links.push({
    label: '&laquo; Anterior',
    page: currentPage.value > 1 ? currentPage.value - 1 : null,
    active: false,
  })

  // Páginas
  const max = 5
  let start = Math.max(1, currentPage.value - 2)
  let end = Math.min(totalPages.value, start + max - 1)
  if (end - start < max - 1) start = Math.max(1, end - max + 1)

  for (let p = start; p <= end; p++) {
    links.push({ label: String(p), page: p, active: p === currentPage.value })
  }

  // Próximo
  links.push({
    label: 'Próximo &raquo;',
    page: currentPage.value < totalPages.value ? currentPage.value + 1 : null,
    active: false,
  })

  return links
})

const goToPage = (page) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
}

const handleExport = () => {
  const columns = [
    { key: 'supplier_code', label: 'Código' },
    { key: 'name', label: 'Nome' },
    { key: 'roleName', label: 'Perfil' },
  ]

  exportToExcel(filteredUsers.value, columns, 'ejagua_usuarios')
}

onMounted(async () => {
  await loadRoles()
  await loadUsers()

  if (route.query.created_id) {
    highlightId.value = Number(route.query.created_id)
    toastMessage.value = 'Usuário criado com sucesso!'
    setTimeout(() => (toastMessage.value = ''), 2500)
  }

  if (route.query.updated_id) {
    highlightId.value = Number(route.query.updated_id)
    toastMessage.value = 'Usuário atualizado com sucesso!'
    setTimeout(() => (toastMessage.value = ''), 2500)
  }
})
</script>

<style scoped>
.input-search {
  @apply rounded-lg border border-gray-300 py-2 text-[15px] text-gray-900 uppercase placeholder-gray-400 placeholder:normal-case transition-all duration-200 focus:outline-none;
}

.input-search:focus {
  border-color: #093F87;
  box-shadow: 0 0 0 3px rgba(9, 63, 135, 0.1);
}

.input-filter {
  @apply rounded-lg border border-gray-200 bg-white px-3 py-2 text-[15px] text-gray-600 transition-all duration-200 focus:outline-none appearance-none cursor-pointer;
  padding-right: 2rem;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1rem 1rem;
}

.input-filter:focus {
  border-color: #093F87;
  box-shadow: 0 0 0 3px rgba(9, 63, 135, 0.1);
}

.th {
  @apply px-4 py-3 text-left text-sm font-semibold text-gray-600;
}

.btn-primary {
  background: linear-gradient(135deg, #093F87 0%, #0B56B3 100%);
  box-shadow: 0 4px 14px 0 rgba(9, 63, 135, 0.35);
}

.btn-primary:hover {
  background: linear-gradient(135deg, #0B56B3 0%, #1565C0 100%);
  box-shadow: 0 6px 20px 0 rgba(9, 63, 135, 0.45);
  transform: translateY(-1px);
}

.btn-primary:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px 0 rgba(9, 63, 135, 0.3);
}

.pg-active {
  background: linear-gradient(135deg, #093F87 0%, #0B56B3 100%);
  box-shadow: 0 2px 8px 0 rgba(9, 63, 135, 0.3);
}

@keyframes rowHighlight {
  0% { background-color: #dbeafe; }
  100% { background-color: transparent; }
}
.animate-rowHighlight {
  animation: rowHighlight 2s ease-out;
}

.toast-enter-active { transition: all 0.3s ease-out; }
.toast-leave-active { transition: all 0.2s ease-in; }
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
