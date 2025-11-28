<template>
  <div class="p-6 flex justify-center">
    <div class="w-full max-w-lg space-y-8">
      <!-- TÍTULO + VOLTAR -->
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-semibold text-gray-800">Novo Usuário</h1>

        <RouterLink
          to="/dashboard/users"
          class="text-gray-600 hover:text-[#093F87] transition font-medium"
        >
          Voltar
        </RouterLink>
      </div>

      <!-- FORMULÁRIO -->
      <form @submit.prevent="saveUser">
        <div class="bg-white p-8 rounded-2xl shadow border border-gray-200 space-y-6">
          <!-- Perfil -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Perfil <span class="text-red-500">*</span>
            </label>

            <select
              v-model="form.role_id"
              class="input w-full"
              :class="{ 'border-red-500': erroRole }"
            >
              <option value="">Selecione...</option>
              <option v-for="r in roles" :key="r.id" :value="r.id">
                {{ r.type }}
              </option>
            </select>

            <p v-if="erroRole" class="text-red-500 text-xs mt-1">Selecione um perfil.</p>
          </div>

          <!-- Código (AUTOCOMPLETE SIMPLES E SEGURO) -->
          <div class="relative">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Usuário <span class="text-red-500">*</span>
            </label>

            <input
              v-model="form.supplier_code"
              type="text"
              placeholder="Ex: 1010"
              class="input w-full"
              :class="{ 'border-red-500': erroSupplier }"
              @input="filterSuppliers"
              @blur="closeList"
              @focus="filterSuppliers"
            />

            <!-- DROPDOWN -->
            <ul
              v-if="showList && filteredSuppliers.length"
              class="absolute z-50 w-full bg-white border border-gray-300 rounded-lg mt-1 max-h-48 overflow-auto shadow-lg"
            >
              <li
                v-for="rep in filteredSuppliers"
                :key="rep.cod_repres"
                @mousedown.prevent="selectSupplier(rep)"
                class="px-4 py-2 hover:bg-gray-100 cursor-pointer"
              >
                <span class="font-semibold">{{ rep.cod_repres }}</span> —
                {{ rep.nom_repres || rep.nom_guerra || rep.raz_social }}
              </li>
            </ul>

            <p v-if="erroSupplier" class="text-red-500 text-xs mt-1">Informe o código.</p>

            <p v-if="nomeNaoEncontrado" class="text-red-500 text-xs mt-1">
              Nenhum representante encontrado para esse código.
            </p>
          </div>

          <!-- Nome -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nome</label>
            <input
              v-model="form.name"
              type="text"
              class="input w-full bg-gray-100 text-gray-600 cursor-not-allowed"
              readonly
            />
          </div>

          <!-- Senha -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Senha <span class="text-red-500">*</span>
            </label>

            <input
              v-model="form.password"
              type="password"
              placeholder="Digite a senha"
              class="input w-full"
              :class="{ 'border-red-500': erroPassword }"
            />

            <p v-if="erroPassword" class="text-red-500 text-xs mt-1">Digite a senha.</p>
          </div>

          <!-- Botão -->
          <button
            type="submit"
            class="w-full bg-[#093F87] text-white py-3 rounded-lg font-semibold hover:bg-[#0B56B3] transition"
          >
            Salvar Usuário
          </button>

          <!-- MENSAGENS -->
          <p v-if="mensagemSucesso" class="text-green-600 text-sm text-center font-medium">
            {{ mensagemSucesso }}
          </p>

          <p v-if="mensagemErro" class="text-red-500 text-sm text-center font-medium">
            {{ mensagemErro }}
          </p>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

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

/* EXIBIÇÃO DROPDOWN */
const showList = ref(false)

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

  try {
    await api.post('/auth/register', {
      name: form.value.name,
      password: form.value.password,
      supplier_code: form.value.supplier_code,
      user_type: form.value.role_id, // 👈 CAMPO CORRETO
    })
    mensagemSucesso.value = 'Usuário criado com sucesso!'

    setTimeout(() => router.push('/dashboard/users'), 1000)
  } catch (error) {
    mensagemErro.value = error.response?.data?.message || 'Erro ao salvar usuário.'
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
  @apply border border-gray-300 rounded-lg px-4 py-2
    focus:ring-2 focus:ring-[#093F87] outline-none;
}
</style>
