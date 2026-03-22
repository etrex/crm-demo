<script setup>
import { ref, computed } from 'vue'
import { useCompaniesStore } from '../stores/companies'
import { useContactsStore } from '../stores/contacts'
import DataTable from '../components/common/DataTable.vue'
import SearchInput from '../components/common/SearchInput.vue'
import Modal from '../components/common/Modal.vue'
import ConfirmDialog from '../components/common/ConfirmDialog.vue'

const companiesStore = useCompaniesStore()
const contactsStore = useContactsStore()

const search = ref('')
const showForm = ref(false)
const showDelete = ref(false)
const showDetail = ref(false)
const editingCompany = ref(null)
const deleteTarget = ref(null)
const selectedCompany = ref(null)

const form = ref({ name: '', industry: '', size: '', website: '', phone: '', address: '' })

const columns = [
  { key: 'name', label: '公司名稱' },
  { key: 'industry', label: '產業' },
  { key: 'size', label: '規模' },
  { key: 'phone', label: '電話' },
  { key: 'address', label: '地址' },
]

const filteredCompanies = computed(() => {
  if (!search.value) return companiesStore.companies
  const q = search.value.toLowerCase()
  return companiesStore.companies.filter(c => c.name.toLowerCase().includes(q) || (c.industry || '').toLowerCase().includes(q))
})

function openCreate() {
  editingCompany.value = null
  form.value = { name: '', industry: '', size: '', website: '', phone: '', address: '' }
  showForm.value = true
}

function openEdit(company) {
  editingCompany.value = company
  form.value = { ...company }
  showForm.value = true
}

function saveCompany() {
  if (editingCompany.value) {
    companiesStore.updateCompany(editingCompany.value.id, form.value)
  } else {
    companiesStore.addCompany(form.value)
  }
  showForm.value = false
}

function confirmDelete(company) {
  deleteTarget.value = company
  showDelete.value = true
}

function doDelete() {
  if (deleteTarget.value) {
    companiesStore.deleteCompany(deleteTarget.value.id)
    showDelete.value = false
    deleteTarget.value = null
  }
}

function viewDetail(company) {
  selectedCompany.value = company
  showDetail.value = true
}

const companyContacts = computed(() => {
  if (!selectedCompany.value) return []
  return contactsStore.contacts.filter(c => c.companyId === selectedCompany.value.id)
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between flex-wrap gap-3">
      <SearchInput v-model="search" placeholder="搜尋公司..." class="w-64" />
      <button @click="openCreate" class="px-4 py-2 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600">+ 新增公司</button>
    </div>

    <DataTable :columns="columns" :data="filteredCompanies" @row-click="viewDetail">
      <template #actions="{ row }">
        <button @click="openEdit(row)" class="text-blue-500 hover:text-blue-700 text-sm mr-2">編輯</button>
        <button @click="confirmDelete(row)" class="text-red-500 hover:text-red-700 text-sm">刪除</button>
      </template>
    </DataTable>

    <!-- Create/Edit Modal -->
    <Modal :show="showForm" :title="editingCompany ? '編輯公司' : '新增公司'" size="lg" @close="showForm = false">
      <form @submit.prevent="saveCompany" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">公司名稱 *</label>
            <input v-model="form.name" required class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">產業</label>
            <input v-model="form.industry" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">規模</label>
            <select v-model="form.size" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">-- 選擇 --</option>
              <option value="1-50">1-50 人</option>
              <option value="51-200">51-200 人</option>
              <option value="201-500">201-500 人</option>
              <option value="500+">500+ 人</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">網站</label>
            <input v-model="form.website" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">電話</label>
            <input v-model="form.phone" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">地址</label>
            <input v-model="form.address" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
      </form>
      <template #footer>
        <div class="flex justify-end gap-3">
          <button @click="showForm = false" class="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">取消</button>
          <button @click="saveCompany" class="px-4 py-2 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600">儲存</button>
        </div>
      </template>
    </Modal>

    <!-- Detail Modal -->
    <Modal :show="showDetail" :title="selectedCompany?.name || ''" size="lg" @close="showDetail = false">
      <div v-if="selectedCompany" class="space-y-4">
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div><span class="text-gray-500">產業：</span>{{ selectedCompany.industry }}</div>
          <div><span class="text-gray-500">規模：</span>{{ selectedCompany.size }}</div>
          <div><span class="text-gray-500">電話：</span>{{ selectedCompany.phone }}</div>
          <div><span class="text-gray-500">網站：</span>{{ selectedCompany.website }}</div>
          <div class="col-span-2"><span class="text-gray-500">地址：</span>{{ selectedCompany.address }}</div>
        </div>
        <div>
          <h4 class="text-sm font-semibold text-gray-700 mb-2">關聯聯絡人 ({{ companyContacts.length }})</h4>
          <div class="space-y-2">
            <div v-for="c in companyContacts" :key="c.id" class="flex items-center gap-3 p-2 bg-gray-50 rounded text-sm">
              <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-600">{{ c.name.charAt(0) }}</div>
              <div>
                <p class="font-medium text-gray-800">{{ c.name }}</p>
                <p class="text-xs text-gray-500">{{ c.position }} · {{ c.email }}</p>
              </div>
            </div>
            <p v-if="!companyContacts.length" class="text-gray-400 text-sm">暫無聯絡人</p>
          </div>
        </div>
      </div>
    </Modal>

    <ConfirmDialog :show="showDelete" title="刪除公司" :message="`確定要刪除「${deleteTarget?.name}」嗎？`" @confirm="doDelete" @cancel="showDelete = false" />
  </div>
</template>
