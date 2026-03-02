<template>
  <div class="space-y-6">
    <!-- Card único -->
    <div
      class="overflow-hidden rounded-2xl bg-white"
      style="
        box-shadow:
          0 4px 16px rgba(0, 0, 0, 0.06),
          0 1px 3px rgba(0, 0, 0, 0.04);
      "
    >
      <div
        class="h-1.5"
        style="background: linear-gradient(to right, #0a1e44, #093f87, #1565c0)"
      ></div>

      <div class="p-6">
        <!-- Título + Busca + Filtro Status -->
        <div class="flex items-center gap-3 mb-5">
          <h2 class="text-xl font-bold text-gray-900 shrink-0">Clientes</h2>

          <div class="relative ml-auto max-w-sm w-full">
            <span
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            >
              <MagnifyingGlassIcon class="w-4 h-4" />
            </span>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Buscar por nome, código ou CPF/CNPJ..."
              class="input-search w-full pl-9 pr-3"
              @input="onSearchChange"
            />
          </div>

          <select v-model="filterStatus" class="input-filter shrink-0" @change="applyFilters">
            <option value="">Todos os status</option>
            <option value="true">Ativo</option>
            <option value="false">Inativo</option>
          </select>

          <SuccessButton @click="handleExport" class="shrink-0">
            <ArrowDownTrayIcon class="w-4 h-4" />
            Exportar Excel
          </SuccessButton>
        </div>

        <!-- Chip de filtro ativo -->
        <div v-if="hasActiveFilters" class="flex items-center gap-2 mb-4">
          <span
            v-if="filterStatus !== ''"
            class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold"
            :class="
              filterStatus === 'true'
                ? 'bg-green-50 text-green-700 ring-1 ring-green-600/20'
                : 'bg-red-50 text-red-600 ring-1 ring-red-500/20'
            "
          >
            {{ filterStatus === 'true' ? 'Ativo' : 'Inativo' }}
            <button
              @click="clearStatusFilter"
              class="ml-0.5 rounded-full p-0.5 hover:bg-black/10 transition"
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
              <tr class="border-b border-gray-100" style="background: rgba(248, 250, 252, 0.8)">
                <th class="th cursor-pointer select-none" @click="changeSort('code')">
                  <div class="flex items-center gap-1">
                    Código
                    <ChevronUpIcon
                      v-if="sortBy === 'code' && sortDir === 'asc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                    <ChevronDownIcon
                      v-if="sortBy === 'code' && sortDir === 'desc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                  </div>
                </th>

                <th class="th cursor-pointer select-none" @click="changeSort('name')">
                  <div class="flex items-center gap-1">
                    Nome
                    <ChevronUpIcon
                      v-if="sortBy === 'name' && sortDir === 'asc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                    <ChevronDownIcon
                      v-if="sortBy === 'name' && sortDir === 'desc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                  </div>
                </th>

                <th class="th cursor-pointer select-none" @click="changeSort('cnpj_cpf')">
                  <div class="flex items-center gap-1">
                    CPF/CNPJ
                    <ChevronUpIcon
                      v-if="sortBy === 'cnpj_cpf' && sortDir === 'asc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                    <ChevronDownIcon
                      v-if="sortBy === 'cnpj_cpf' && sortDir === 'desc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                  </div>
                </th>

                <th class="th cursor-pointer select-none" @click="changeSort('address')">
                  <div class="flex items-center gap-1">
                    Endereço
                    <ChevronUpIcon
                      v-if="sortBy === 'address' && sortDir === 'asc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                    <ChevronDownIcon
                      v-if="sortBy === 'address' && sortDir === 'desc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                  </div>
                </th>

                <th class="th cursor-pointer select-none" @click="changeSort('neighborhood')">
                  <div class="flex items-center gap-1">
                    Bairro
                    <ChevronUpIcon
                      v-if="sortBy === 'neighborhood' && sortDir === 'asc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                    <ChevronDownIcon
                      v-if="sortBy === 'neighborhood' && sortDir === 'desc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                  </div>
                </th>

                <th class="th cursor-pointer select-none" @click="changeSort('city')">
                  <div class="flex items-center gap-1">
                    Cidade
                    <ChevronUpIcon
                      v-if="sortBy === 'city' && sortDir === 'asc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                    <ChevronDownIcon
                      v-if="sortBy === 'city' && sortDir === 'desc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                  </div>
                </th>

                <th class="th cursor-pointer select-none" @click="changeSort('state')">
                  <div class="flex items-center gap-1">
                    UF
                    <ChevronUpIcon
                      v-if="sortBy === 'state' && sortDir === 'asc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                    <ChevronDownIcon
                      v-if="sortBy === 'state' && sortDir === 'desc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                  </div>
                </th>

                <th class="th cursor-pointer select-none" @click="changeSort('phone')">
                  <div class="flex items-center gap-1">
                    Telefone
                    <ChevronUpIcon
                      v-if="sortBy === 'phone' && sortDir === 'asc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                    <ChevronDownIcon
                      v-if="sortBy === 'phone' && sortDir === 'desc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                  </div>
                </th>

                <th class="th cursor-pointer select-none" @click="changeSort('representative')">
                  <div class="flex items-center gap-1">
                    Representante
                    <ChevronUpIcon
                      v-if="sortBy === 'representative' && sortDir === 'asc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                    <ChevronDownIcon
                      v-if="sortBy === 'representative' && sortDir === 'desc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                  </div>
                </th>

                <th class="th cursor-pointer select-none" @click="changeSort('is_active')">
                  <div class="flex items-center gap-1">
                    Status
                    <ChevronUpIcon
                      v-if="sortBy === 'is_active' && sortDir === 'asc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                    <ChevronDownIcon
                      v-if="sortBy === 'is_active' && sortDir === 'desc'"
                      class="w-3.5 h-3.5 text-gray-400"
                    />
                  </div>
                </th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="customer in paginatedCustomers"
                :key="customer.id"
                class="border-b border-gray-50 last:border-0 transition-colors hover:bg-gray-50/50"
              >
                <td class="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                  {{ customer.code }}
                </td>
                <td class="px-4 py-3 text-gray-700 whitespace-nowrap">{{ customer.name }}</td>
                <td class="px-4 py-3 text-gray-600 whitespace-nowrap">{{ customer.cnpj_cpf }}</td>
                <td class="px-4 py-3 text-gray-600 whitespace-nowrap">{{ customer.address }}</td>
                <td class="px-4 py-3 text-gray-600 whitespace-nowrap">
                  {{ customer.neighborhood }}
                </td>
                <td class="px-4 py-3 text-gray-600 whitespace-nowrap">{{ customer.city }}</td>
                <td class="px-4 py-3 text-gray-600 whitespace-nowrap">{{ customer.state }}</td>
                <td class="px-4 py-3 text-gray-600 whitespace-nowrap">{{ customer.phone }}</td>
                <td class="px-4 py-3 text-gray-600 whitespace-nowrap">
                  {{ customer.representative }}
                </td>
                <td class="px-4 py-3">
                  <span
                    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                    :class="
                      customer.is_active
                        ? 'bg-green-50 text-green-700 ring-1 ring-green-600/20'
                        : 'bg-red-50 text-red-600 ring-1 ring-red-500/20'
                    "
                  >
                    {{ customer.is_active ? 'Ativo' : 'Inativo' }}
                  </span>
                </td>
              </tr>

              <tr v-if="!loading && paginatedCustomers.length === 0">
                <td colspan="10" class="px-4 py-12 text-center text-gray-400">
                  {{
                    searchQuery
                      ? 'Nenhum cliente encontrado para a busca.'
                      : 'Nenhum cliente cadastrado.'
                  }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Paginação -->
        <div
          v-if="!loading && totalItems > 0"
          class="mt-5 flex flex-wrap gap-2"
          style="border-top: 1px solid rgba(0, 0, 0, 0.04); padding-top: 1rem"
        >
          <template v-for="(link, idx) in paginationLinks" :key="idx">
            <button
              v-if="link.page !== null"
              @click="goToPage(link.page)"
              class="rounded-lg border px-3 py-1.5 text-sm font-medium transition"
              :class="
                link.active
                  ? 'pg-active text-white border-transparent'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              "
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
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import api from '@/services/api'
import { exportToExcel } from '@/utils/exportExcel'

import { SuccessButton } from '@jagua/ui'
import {
  ChevronUpIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  ArrowDownTrayIcon,
} from '@heroicons/vue/24/outline'

// Dados
const allCustomers = ref([])
const loading = ref(true)

// Busca e filtros
const searchQuery = ref('')
const filterStatus = ref('')

// Ordenação
const sortBy = ref('code')
const sortDir = ref('asc')

// Paginação
const currentPage = ref(1)
const perPage = ref(20)

const hasActiveFilters = computed(() => filterStatus.value !== '' || !!searchQuery.value)

const loadCustomers = async () => {
  loading.value = true
  try {
    const { data } = await api.get('/customers')
    const paginated = data.data || {}
    const lista = paginated.data || []

    allCustomers.value = lista.map((c) => {
      const sup = c.suppliers?.[0]
      const representative = sup ? `${sup.id_supplier_remote} - ${sup.name}` : ''

      return {
        id: c.id,
        code: c.id_customer_remote || '',
        name: c.name || '',
        cnpj_cpf: c.cnpj_cpf || '',
        phone: c.phone || '',
        address: c.address || '',
        neighborhood: c.neighborhood || '',
        city: c.city || '',
        state: c.state || '',
        representative,
        is_active: c.status === 'A',
      }
    })
  } catch (e) {
    console.error('Erro ao carregar clientes:', e)
    allCustomers.value = []
  }
  loading.value = false
  applyFilters()
}

// FILTROS
const filteredCustomers = ref([])

const applyFilters = () => {
  let list = [...allCustomers.value]

  if (searchQuery.value) {
    const term = searchQuery.value.toLowerCase()
    list = list.filter(
      (c) =>
        c.name?.toLowerCase().includes(term) ||
        c.code?.toString().toLowerCase().includes(term) ||
        c.cnpj_cpf?.toLowerCase().includes(term) ||
        c.address?.toLowerCase().includes(term) ||
        c.neighborhood?.toLowerCase().includes(term) ||
        c.city?.toLowerCase().includes(term) ||
        c.state?.toLowerCase().includes(term) ||
        c.representative?.toLowerCase().includes(term),
    )
  }

  if (filterStatus.value !== '') {
    const isActive = filterStatus.value === 'true'
    list = list.filter((c) => c.is_active === isActive)
  }

  list.sort((a, b) => {
    const A = a[sortBy.value] ?? ''
    const B = b[sortBy.value] ?? ''

    if (A < B) return sortDir.value === 'asc' ? -1 : 1
    if (A > B) return sortDir.value === 'asc' ? 1 : -1
    return 0
  })

  filteredCustomers.value = list
  currentPage.value = 1
}

let debounceTimer = null
const onSearchChange = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    applyFilters()
  }, 300)
}

const clearStatusFilter = () => {
  filterStatus.value = ''
  applyFilters()
}

const resetFilters = () => {
  searchQuery.value = ''
  filterStatus.value = ''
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
const totalItems = computed(() => filteredCustomers.value.length)
const totalPages = computed(() => Math.ceil(totalItems.value / perPage.value))

const paginatedCustomers = computed(() => {
  const start = (currentPage.value - 1) * perPage.value
  return filteredCustomers.value.slice(start, start + perPage.value)
})

const paginationLinks = computed(() => {
  const links = []

  links.push({
    label: '&laquo; Anterior',
    page: currentPage.value > 1 ? currentPage.value - 1 : null,
    active: false,
  })

  const max = 5
  let start = Math.max(1, currentPage.value - 2)
  let end = Math.min(totalPages.value, start + max - 1)
  if (end - start < max - 1) start = Math.max(1, end - max + 1)

  for (let p = start; p <= end; p++) {
    links.push({ label: String(p), page: p, active: p === currentPage.value })
  }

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
    { key: 'code', label: 'Código' },
    { key: 'name', label: 'Nome' },
    { key: 'cnpj_cpf', label: 'CPF/CNPJ' },
    { key: 'address', label: 'Endereço' },
    { key: 'neighborhood', label: 'Bairro' },
    { key: 'city', label: 'Cidade' },
    { key: 'state', label: 'UF' },
    { key: 'phone', label: 'Telefone' },
    { key: 'representative', label: 'Representante' },
    { key: 'is_active', label: 'Status' },
  ]

  const data = filteredCustomers.value.map((c) => ({
    ...c,
    is_active: c.is_active ? 'Ativo' : 'Inativo',
  }))

  exportToExcel(data, columns, 'ejagua_clientes')
}

onMounted(() => {
  loadCustomers()
})
</script>

<style scoped>
.input-search {
  @apply rounded-lg border border-gray-300 py-2 text-[15px] text-gray-900 uppercase placeholder-gray-400 placeholder:normal-case transition-all duration-200 focus:outline-none;
}

.input-search:focus {
  border-color: #093f87;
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
  border-color: #093f87;
  box-shadow: 0 0 0 3px rgba(9, 63, 135, 0.1);
}

.th {
  @apply px-4 py-3 text-left text-sm font-semibold text-gray-600 whitespace-nowrap;
}

.pg-active {
  background: linear-gradient(135deg, #093f87 0%, #0b56b3 100%);
  box-shadow: 0 2px 8px 0 rgba(9, 63, 135, 0.3);
}
</style>
