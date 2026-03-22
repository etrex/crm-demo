<script setup>
import { ref, computed } from 'vue'
import { useDealsStore, DEAL_STAGES } from '../stores/deals'
import { useContactsStore } from '../stores/contacts'
import { useCompaniesStore } from '../stores/companies'
import KanbanBoard from '../components/deals/KanbanBoard.vue'
import DataTable from '../components/common/DataTable.vue'
import Modal from '../components/common/Modal.vue'
import ConfirmDialog from '../components/common/ConfirmDialog.vue'
import SearchInput from '../components/common/SearchInput.vue'

const dealsStore = useDealsStore()
const contactsStore = useContactsStore()
const companiesStore = useCompaniesStore()

const viewMode = ref('kanban')
const search = ref('')
const showForm = ref(false)
const showDelete = ref(false)
const editingDeal = ref(null)
const deleteTarget = ref(null)

const form = ref({ title: '', value: 0, stage: 'lead', contactId: '', companyId: '', probability: 50, expectedCloseDate: '', notes: '' })

const columns = [
  { key: 'title', label: '商機名稱' },
  { key: 'companyName', label: '公司' },
  { key: 'contactName', label: '聯絡人' },
  { key: 'value', label: '金額' },
  { key: 'stage', label: '階段' },
  { key: 'probability', label: '成功率' },
  { key: 'expectedCloseDate', label: '預計成交日' },
]

const filteredDeals = computed(() => {
  if (!search.value) return dealsStore.deals
  const q = search.value.toLowerCase()
  return dealsStore.deals.filter(d => d.title.toLowerCase().includes(q) || (d.companyName || '').toLowerCase().includes(q))
})

function formatCurrency(val) {
  return new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', maximumFractionDigits: 0 }).format(val)
}

function stageLabel(stageId) {
  return DEAL_STAGES.find(s => s.id === stageId)?.label || stageId
}

function openCreate() {
  editingDeal.value = null
  form.value = { title: '', value: 0, stage: 'lead', contactId: '', companyId: '', probability: 50, expectedCloseDate: '', notes: '' }
  showForm.value = true
}

function openEdit(deal) {
  editingDeal.value = deal
  form.value = { ...deal }
  showForm.value = true
}

function saveDeal() {
  const contact = contactsStore.getContact(form.value.contactId)
  const company = companiesStore.getCompany(form.value.companyId)
  const data = {
    ...form.value,
    value: Number(form.value.value),
    probability: Number(form.value.probability),
    contactName: contact?.name || '',
    companyName: company?.name || '',
  }
  if (editingDeal.value) {
    dealsStore.updateDeal(editingDeal.value.id, data)
  } else {
    dealsStore.addDeal(data)
  }
  showForm.value = false
}

function confirmDelete(deal) {
  deleteTarget.value = deal
  showDelete.value = true
}

function doDelete() {
  if (deleteTarget.value) {
    dealsStore.deleteDeal(deleteTarget.value.id)
    showDelete.value = false
    deleteTarget.value = null
  }
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div class="flex items-center gap-3">
        <SearchInput v-model="search" placeholder="搜尋商機..." class="w-64" />
        <div class="flex bg-gray-100 rounded-lg p-0.5">
          <button @click="viewMode = 'kanban'" class="px-3 py-1.5 text-sm rounded-md transition-colors" :class="viewMode === 'kanban' ? 'bg-white shadow text-blue-600' : 'text-gray-600'">看板</button>
          <button @click="viewMode = 'table'" class="px-3 py-1.5 text-sm rounded-md transition-colors" :class="viewMode === 'table' ? 'bg-white shadow text-blue-600' : 'text-gray-600'">表格</button>
        </div>
      </div>
      <button @click="openCreate" class="px-4 py-2 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600">+ 新增商機</button>
    </div>

    <KanbanBoard v-if="viewMode === 'kanban'" @edit-deal="openEdit" />

    <DataTable v-else :columns="columns" :data="filteredDeals" @row-click="openEdit">
      <template #cell-value="{ value }">
        <span class="font-semibold text-blue-600">{{ formatCurrency(value) }}</span>
      </template>
      <template #cell-stage="{ value }">
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" :class="DEAL_STAGES.find(s => s.id === value)?.color || ''">
          {{ stageLabel(value) }}
        </span>
      </template>
      <template #cell-probability="{ value }">{{ value }}%</template>
      <template #actions="{ row }">
        <button @click="openEdit(row)" class="text-blue-500 hover:text-blue-700 text-sm mr-2">編輯</button>
        <button @click="confirmDelete(row)" class="text-red-500 hover:text-red-700 text-sm">刪除</button>
      </template>
    </DataTable>

    <!-- Create/Edit Modal -->
    <Modal :show="showForm" :title="editingDeal ? '編輯商機' : '新增商機'" size="lg" @close="showForm = false">
      <form @submit.prevent="saveDeal" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div class="col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-1">商機名稱 *</label>
            <input v-model="form.title" required class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">金額 (NT$)</label>
            <input v-model.number="form.value" type="number" min="0" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">階段</label>
            <select v-model="form.stage" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option v-for="s in DEAL_STAGES" :key="s.id" :value="s.id">{{ s.label }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">聯絡人</label>
            <select v-model="form.contactId" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">-- 選擇 --</option>
              <option v-for="c in contactsStore.contacts" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">公司</label>
            <select v-model="form.companyId" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">-- 選擇 --</option>
              <option v-for="c in companiesStore.companies" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">成功率 (%)</label>
            <input v-model.number="form.probability" type="number" min="0" max="100" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">預計成交日</label>
            <input v-model="form.expectedCloseDate" type="date" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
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
          <button @click="saveDeal" class="px-4 py-2 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600">儲存</button>
        </div>
      </template>
    </Modal>

    <ConfirmDialog :show="showDelete" title="刪除商機" :message="`確定要刪除「${deleteTarget?.title}」嗎？`" @confirm="doDelete" @cancel="showDelete = false" />
  </div>
</template>
