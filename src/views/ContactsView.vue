<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useContactsStore } from '../stores/contacts'
import { useCompaniesStore } from '../stores/companies'
import { useActivitiesStore } from '../stores/activities'
import DataTable from '../components/common/DataTable.vue'
import SearchInput from '../components/common/SearchInput.vue'
import StatusBadge from '../components/common/StatusBadge.vue'
import Modal from '../components/common/Modal.vue'
import ConfirmDialog from '../components/common/ConfirmDialog.vue'

const router = useRouter()
const contactsStore = useContactsStore()
const companiesStore = useCompaniesStore()
const activitiesStore = useActivitiesStore()

const search = ref('')
const showForm = ref(false)
const showDelete = ref(false)
const editingContact = ref(null)
const deleteTarget = ref(null)
const statusFilter = ref('')

const form = ref({ name: '', email: '', phone: '', companyId: '', position: '', status: 'active', tags: [], notes: '' })

const columns = [
  { key: 'name', label: '姓名' },
  { key: 'email', label: '電子郵件' },
  { key: 'phone', label: '電話' },
  { key: 'companyName', label: '公司' },
  { key: 'position', label: '職稱' },
  { key: 'status', label: '狀態' },
]

const filteredContacts = computed(() => {
  let list = contactsStore.contacts
  if (search.value) {
    const q = search.value.toLowerCase()
    list = list.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || (c.companyName || '').toLowerCase().includes(q))
  }
  if (statusFilter.value) {
    list = list.filter(c => c.status === statusFilter.value)
  }
  return list
})

function openCreate() {
  editingContact.value = null
  form.value = { name: '', email: '', phone: '', companyId: '', position: '', status: 'active', tags: [], notes: '' }
  showForm.value = true
}

function openEdit(contact) {
  editingContact.value = contact
  form.value = { ...contact }
  showForm.value = true
}

function saveContact() {
  const company = companiesStore.getCompany(form.value.companyId)
  const data = { ...form.value, companyName: company?.name || '' }
  if (editingContact.value) {
    contactsStore.updateContact(editingContact.value.id, data)
    activitiesStore.addActivity({ type: 'note', description: `更新了聯絡人資料`, entityType: 'contact', entityId: editingContact.value.id, entityName: data.name })
  } else {
    contactsStore.addContact(data)
    activitiesStore.addActivity({ type: 'note', description: `新增了聯絡人`, entityType: 'contact', entityId: 'new', entityName: data.name })
  }
  showForm.value = false
}

function confirmDelete(contact) {
  deleteTarget.value = contact
  showDelete.value = true
}

function doDelete() {
  if (deleteTarget.value) {
    contactsStore.deleteContact(deleteTarget.value.id)
    showDelete.value = false
    deleteTarget.value = null
  }
}

function goDetail(row) {
  router.push(`/contacts/${row.id}`)
}

function exportContacts() {
  const blob = new Blob([JSON.stringify(contactsStore.contacts, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'contacts.json'
  a.click()
  URL.revokeObjectURL(url)
}

function importContacts(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result)
      if (Array.isArray(data)) {
        data.forEach(c => contactsStore.addContact(c))
      }
    } catch { /* ignore */ }
  }
  reader.readAsText(file)
  e.target.value = ''
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div class="flex items-center gap-3 flex-wrap">
        <SearchInput v-model="search" placeholder="搜尋聯絡人..." class="w-64" />
        <select v-model="statusFilter" class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">全部狀態</option>
          <option value="active">活躍</option>
          <option value="inactive">停用</option>
          <option value="lead">潛在</option>
        </select>
      </div>
      <div class="flex items-center gap-2">
        <button @click="exportContacts" class="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">匯出</button>
        <label class="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer">
          匯入
          <input type="file" accept=".json" class="hidden" @change="importContacts" />
        </label>
        <button @click="openCreate" class="px-4 py-2 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600">+ 新增聯絡人</button>
      </div>
    </div>

    <DataTable :columns="columns" :data="filteredContacts" @row-click="goDetail">
      <template #cell-status="{ value }">
        <StatusBadge :status="value" />
      </template>
      <template #actions="{ row }">
        <button @click="openEdit(row)" class="text-blue-500 hover:text-blue-700 text-sm mr-2">編輯</button>
        <button @click="confirmDelete(row)" class="text-red-500 hover:text-red-700 text-sm">刪除</button>
      </template>
    </DataTable>

    <!-- Create/Edit Modal -->
    <Modal :show="showForm" :title="editingContact ? '編輯聯絡人' : '新增聯絡人'" size="lg" @close="showForm = false">
      <form @submit.prevent="saveContact" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">姓名 *</label>
            <input v-model="form.name" required class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">電子郵件</label>
            <input v-model="form.email" type="email" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">電話</label>
            <input v-model="form.phone" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">公司</label>
            <select v-model="form.companyId" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">-- 選擇公司 --</option>
              <option v-for="c in companiesStore.companies" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">職稱</label>
            <input v-model="form.position" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">狀態</label>
            <select v-model="form.status" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="active">活躍</option>
              <option value="inactive">停用</option>
              <option value="lead">潛在</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">備註</label>
          <textarea v-model="form.notes" rows="3" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
      </form>
      <template #footer>
        <div class="flex justify-end gap-3">
          <button @click="showForm = false" class="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">取消</button>
          <button @click="saveContact" class="px-4 py-2 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600">儲存</button>
        </div>
      </template>
    </Modal>

    <ConfirmDialog :show="showDelete" title="刪除聯絡人" :message="`確定要刪除「${deleteTarget?.name}」嗎？此操作無法復原。`" @confirm="doDelete" @cancel="showDelete = false" />
  </div>
</template>
