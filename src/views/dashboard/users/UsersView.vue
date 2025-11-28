<template>
  <div class="space-y-8">
    <!-- Cabeçalho -->
    <div class="flex justify-between items-center">
      <h1 class="text-3xl font-semibold text-gray-800">Usuários</h1>

      <RouterLink
        to="/dashboard/users/create"
        class="bg-[#093F87] text-white px-4 py-2 rounded-lg hover:bg-[#0B56B3] transition"
      >
        Novo Usuário
      </RouterLink>
    </div>

    <!-- Toast -->
    <div
      v-if="toastMessage"
      class="fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded shadow-lg animate-fade z-50"
    >
      {{ toastMessage }}
    </div>

    <!-- Filtros -->
    <div class="bg-white p-6 rounded-xl shadow-md border border-gray-200">
      <form
        @submit.prevent="applyFilters"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <input
          v-model="filters.supplier_code"
          type="text"
          placeholder="Pesquisar por código"
          class="input"
          @input="onFilterChange"
        />

        <input
          v-model="filters.name"
          type="text"
          placeholder="Pesquisar por nome"
          class="input"
          @input="onFilterChange"
        />

        <select v-model="filters.user_type" class="input" @change="onFilterChange">
          <option value="">Todos os perfis</option>
          <option v-for="r in roles" :key="r.id" :value="r.id">
            {{ r.type }}
          </option>
        </select>

        <div class="flex gap-2">
          <button
            type="submit"
            class="flex-1 bg-[#093F87] text-white rounded-lg py-2 hover:bg-[#0B56B3] transition font-medium"
          >
            Filtrar
          </button>

          <button
            type="button"
            @click="resetFilters"
            class="flex-1 bg-gray-200 text-gray-700 rounded-lg py-2 hover:bg-gray-300 transition font-medium"
          >
            Limpar
          </button>
        </div>
      </form>
    </div>

    <!-- Tabela -->
    <div class="overflow-x-auto bg-white rounded-xl shadow border border-gray-200">
      <div v-if="loading" class="p-6 space-y-4">
        <div v-for="n in 5" :key="n" class="animate-pulse h-6 bg-gray-200 rounded"></div>
      </div>

      <table v-else class="min-w-full">
        <thead class="bg-gray-100 text-gray-600 text-sm">
          <tr>
            <!-- Código -->
            <th class="th cursor-pointer select-none relative" @click="changeSort('supplier_code')">
              Código
              <span class="sort-icon">
                <ChevronUpIcon
                  v-if="sortBy === 'supplier_code' && sortDir === 'asc'"
                  class="w-4 h-4"
                />
                <ChevronDownIcon
                  v-if="sortBy === 'supplier_code' && sortDir === 'desc'"
                  class="w-4 h-4"
                />
              </span>
            </th>

            <!-- Nome -->
            <th class="th cursor-pointer select-none relative" @click="changeSort('name')">
              Nome
              <span class="sort-icon">
                <ChevronUpIcon v-if="sortBy === 'name' && sortDir === 'asc'" class="w-4 h-4" />
                <ChevronDownIcon v-if="sortBy === 'name' && sortDir === 'desc'" class="w-4 h-4" />
              </span>
            </th>

            <!-- Perfil -->
            <th class="th cursor-pointer select-none relative" @click="changeSort('roleName')">
              Perfil
              <span class="sort-icon">
                <ChevronUpIcon v-if="sortBy === 'roleName' && sortDir === 'asc'" class="w-4 h-4" />
                <ChevronDownIcon
                  v-if="sortBy === 'roleName' && sortDir === 'desc'"
                  class="w-4 h-4"
                />
              </span>
            </th>

            <!-- Exluir -->
            <th class="th text-center w-32">Exluir</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="user in paginatedUsers"
            :key="user.id"
            :class="[
              'border-b transition',
              user.id === highlightId ? 'bg-blue-50 animate-rowHighlight' : 'hover:bg-gray-50',
            ]"
          >
            <td class="td">{{ user.supplier_code }}</td>
            <td class="td">{{ user.name }}</td>
            <td class="td">{{ user.roleName }}</td>

            <!-- Célula Ações -->
            <td class="td text-left">
              <div class="flex justify-left items-center gap-4">
                <button @click="openDelete(user)">
                  <TrashIcon class="w-5 h-5 text-red-500 hover:text-red-700 cursor-pointer" />
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="!loading && paginatedUsers.length === 0">
            <td colspan="4" class="text-center py-6 text-gray-500">
              Nenhum usuário encontrado. Ajuste os filtros ou limpe a pesquisa.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Paginação -->
    <div
      v-if="!loading && totalItems > 0"
      class="flex flex-col items-center justify-center gap-3 text-sm text-gray-600 mt-6"
    >
      <!-- Texto estilo GitHub / Stripe -->
      <div class="text-gray-700">
        Mostrando
        <span class="font-semibold">{{ pageStart }}</span> –
        <span class="font-semibold">{{ pageEnd }}</span>
        de
        <span class="font-semibold">{{ totalItems }}</span>
        usuários
      </div>

      <!-- Paginação moderna -->
      <div class="flex items-center gap-1">
        <button
          class="px-2 py-1 rounded-lg border text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="currentPage === 1"
          @click="goToPage(1)"
        >
          «
        </button>

        <button
          class="px-2 py-1 rounded-lg border text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="currentPage === 1"
          @click="goToPage(currentPage - 1)"
        >
          ‹
        </button>

        <button
          v-for="page in visiblePages"
          :key="page"
          class="px-3 py-1 rounded-lg border"
          :class="
            page === currentPage
              ? 'bg-[#093F87] text-white border-none shadow-sm'
              : 'bg-white hover:bg-gray-50'
          "
          @click="goToPage(page)"
        >
          {{ page }}
        </button>

        <button
          class="px-2 py-1 rounded-lg border text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="currentPage === totalPages"
          @click="goToPage(currentPage + 1)"
        >
          ›
        </button>

        <button
          class="px-2 py-1 rounded-lg border text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="currentPage === totalPages"
          @click="goToPage(totalPages)"
        >
          »
        </button>
      </div>
    </div>

    <!-- MODAL DE CONFIRMAÇÃO -->
    <ConfirmDeleteModal v-model="showDeleteModal" :user="selectedUser" @confirm="confirmDelete" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/services/api'

import { ChevronUpIcon, ChevronDownIcon, TrashIcon } from '@heroicons/vue/24/outline'

import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal.vue'

const route = useRoute()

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

// Filtros
const filters = ref({ name: '', supplier_code: '', user_type: '' })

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

  if (filters.value.name)
    list = list.filter((u) => u.name?.toLowerCase().includes(filters.value.name.toLowerCase()))

  if (filters.value.supplier_code)
    list = list.filter((u) => u.supplier_code?.toString().includes(filters.value.supplier_code))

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

const onFilterChange = () => applyFilters()

const resetFilters = () => {
  filters.value = { name: '', supplier_code: '', user_type: '' }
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

const pageStart = computed(() =>
  totalItems.value === 0 ? 0 : (currentPage.value - 1) * perPage.value + 1,
)
const pageEnd = computed(() => Math.min(currentPage.value * perPage.value, totalItems.value))

const visiblePages = computed(() => {
  const range = []
  const max = 5
  let start = Math.max(1, currentPage.value - 2)
  let end = Math.min(totalPages.value, start + max - 1)

  if (end - start < max - 1) start = Math.max(1, end - max + 1)

  for (let p = start; p <= end; p++) range.push(p)

  return range
})

const goToPage = (page) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
}

onMounted(async () => {
  await loadRoles()
  await loadUsers()

  if (route.query.created_id) {
    highlightId.value = Number(route.query.created_id)
    toastMessage.value = 'Usuário criado com sucesso!'
    setTimeout(() => (toastMessage.value = ''), 2500)
  }
})
</script>

<style scoped>
.input {
  @apply border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#093F87] outline-none;
}

.th {
  @apply py-3 px-4 text-left font-medium;
}

.td {
  @apply py-3 px-4 text-sm;
}

.sort-icon {
  @apply absolute right-3 top-1/2 -translate-y-1/2;
}

@keyframes rowHighlight {
  0% {
    background-color: #dbeafe;
  }
  100% {
    background-color: transparent;
  }
}
.animate-rowHighlight {
  animation: rowHighlight 2s ease-out;
}

@keyframes fade {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fade {
  animation: fade 0.4s ease-out;
}
</style>
