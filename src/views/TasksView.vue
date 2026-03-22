<script setup>
import { ref, computed } from 'vue'
import { useTasksStore } from '../stores/tasks'
import { useContactsStore } from '../stores/contacts'
import DataTable from '../components/common/DataTable.vue'
import SearchInput from '../components/common/SearchInput.vue'
import StatusBadge from '../components/common/StatusBadge.vue'
import Modal from '../components/common/Modal.vue'
import ConfirmDialog from '../components/common/ConfirmDialog.vue'
import CalendarView from '../components/tasks/CalendarView.vue'

const tasksStore = useTasksStore()
const contactsStore = useContactsStore()

const viewMode = ref('list')
const search = ref('')
const statusFilter = ref('')
const priorityFilter = ref('')
const showForm = ref(false)
const showDelete = ref(false)
const editingTask = ref(null)
const deleteTarget = ref(null)

const form = ref({ title: '', description: '', priority: 'medium', status: 'pending', dueDate: '', contactId: '' })

const columns = [
  { key: 'title', label: '任務名稱' },
  { key: 'priority', label: '優先順序' },
  { key: 'status', label: '狀態' },
  { key: 'dueDate', label: '截止日' },
  { key: 'contactName', label: '相關聯絡人' },
]

const filteredTasks = computed(() => {
  let list = tasksStore.tasks
  if (search.value) {
    const q = search.value.toLowerCase()
    list = list.filter(t => t.title.toLowerCase().includes(q) || (t.contactName || '').toLowerCase().includes(q))
  }
  if (statusFilter.value) list = list.filter(t => t.status === statusFilter.value)
  if (priorityFilter.value) list = list.filter(t => t.priority === priorityFilter.value)
  return list
})

function openCreate() {
  editingTask.value = null
  form.value = { title: '', description: '', priority: 'medium', status: 'pending', dueDate: '', contactId: '' }
  showForm.value = true
}

function openEdit(task) {
  editingTask.value = task
  form.value = { ...task }
  showForm.value = true
}

function saveTask() {
  const contact = contactsStore.getContact(form.value.contactId)
  const data = { ...form.value, contactName: contact?.name || '' }
  if (editingTask.value) {
    tasksStore.updateTask(editingTask.value.id, data)
  } else {
    tasksStore.addTask(data)
  }
  showForm.value = false
}

function confirmDelete(task) {
  deleteTarget.value = task
  showDelete.value = true
}

function doDelete() {
  if (deleteTarget.value) {
    tasksStore.deleteTask(deleteTarget.value.id)
    showDelete.value = false
    deleteTarget.value = null
  }
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div class="flex items-center gap-3 flex-wrap">
        <SearchInput v-model="search" placeholder="搜尋任務..." class="w-64" />
        <select v-model="statusFilter" class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">全部狀態</option>
          <option value="pending">待處理</option>
          <option value="in_progress">進行中</option>
          <option value="completed">已完成</option>
        </select>
        <select v-model="priorityFilter" class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">全部優先序</option>
          <option value="high">高</option>
          <option value="medium">中</option>
          <option value="low">低</option>
        </select>
        <div class="flex bg-gray-100 rounded-lg p-0.5">
          <button @click="viewMode = 'list'" class="px-3 py-1.5 text-sm rounded-md transition-colors" :class="viewMode === 'list' ? 'bg-white shadow text-blue-600' : 'text-gray-600'">列表</button>
          <button @click="viewMode = 'calendar'" class="px-3 py-1.5 text-sm rounded-md transition-colors" :class="viewMode === 'calendar' ? 'bg-white shadow text-blue-600' : 'text-gray-600'">日曆</button>
        </div>
      </div>
      <button @click="openCreate" class="px-4 py-2 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600">+ 新增任務</button>
    </div>

    <template v-if="viewMode === 'list'">
      <DataTable :columns="columns" :data="filteredTasks" @row-click="openEdit">
        <template #cell-priority="{ value }">
          <StatusBadge :status="value" />
        </template>
        <template #cell-status="{ value }">
          <StatusBadge :status="value" />
        </template>
        <template #actions="{ row }">
          <button @click="tasksStore.toggleTask(row.id)" class="text-green-500 hover:text-green-700 text-sm mr-2">{{ row.status === 'completed' ? '重啟' : '完成' }}</button>
          <button @click="openEdit(row)" class="text-blue-500 hover:text-blue-700 text-sm mr-2">編輯</button>
          <button @click="confirmDelete(row)" class="text-red-500 hover:text-red-700 text-sm">刪除</button>
        </template>
      </DataTable>
    </template>

    <CalendarView v-else @select-task="openEdit" />

    <!-- Create/Edit Modal -->
    <Modal :show="showForm" :title="editingTask ? '編輯任務' : '新增任務'" size="md" @close="showForm = false">
      <form @submit.prevent="saveTask" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">任務名稱 *</label>
          <input v-model="form.title" required class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">描述</label>
          <textarea v-model="form.description" rows="3" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">優先順序</label>
            <select v-model="form.priority" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="high">高</option>
              <option value="medium">中</option>
              <option value="low">低</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">狀態</label>
            <select v-model="form.status" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="pending">待處理</option>
              <option value="in_progress">進行中</option>
              <option value="completed">已完成</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">截止日</label>
            <input v-model="form.dueDate" type="date" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">相關聯絡人</label>
            <select v-model="form.contactId" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">-- 選擇 --</option>
              <option v-for="c in contactsStore.contacts" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
        </div>
      </form>
      <template #footer>
        <div class="flex justify-end gap-3">
          <button @click="showForm = false" class="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">取消</button>
          <button @click="saveTask" class="px-4 py-2 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600">儲存</button>
        </div>
      </template>
    </Modal>

    <ConfirmDialog :show="showDelete" title="刪除任務" :message="`確定要刪除「${deleteTarget?.title}」嗎？`" @confirm="doDelete" @cancel="showDelete = false" />
  </div>
</template>
