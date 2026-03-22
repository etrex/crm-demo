<script setup>
import { ref } from 'vue'
import { useContactsStore } from '../stores/contacts'
import { useCompaniesStore } from '../stores/companies'
import { useDealsStore } from '../stores/deals'
import { useTasksStore } from '../stores/tasks'
import { useActivitiesStore } from '../stores/activities'
import ConfirmDialog from '../components/common/ConfirmDialog.vue'

const contactsStore = useContactsStore()
const companiesStore = useCompaniesStore()
const dealsStore = useDealsStore()
const tasksStore = useTasksStore()
const activitiesStore = useActivitiesStore()

const showResetConfirm = ref(false)
const importStatus = ref('')

function exportAll() {
  const data = {
    contacts: contactsStore.contacts,
    companies: companiesStore.companies,
    deals: dealsStore.deals,
    tasks: tasksStore.tasks,
    activities: activitiesStore.activities,
    exportedAt: new Date().toISOString(),
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `crm-backup-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function importAll(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result)
      if (data.contacts) contactsStore.contacts = data.contacts
      if (data.companies) companiesStore.companies = data.companies
      if (data.deals) dealsStore.deals = data.deals
      if (data.tasks) tasksStore.tasks = data.tasks
      if (data.activities) activitiesStore.activities = data.activities
      importStatus.value = 'success'
      setTimeout(() => importStatus.value = '', 3000)
    } catch {
      importStatus.value = 'error'
      setTimeout(() => importStatus.value = '', 3000)
    }
  }
  reader.readAsText(file)
  e.target.value = ''
}

function resetAll() {
  localStorage.removeItem('crm_contacts')
  localStorage.removeItem('crm_companies')
  localStorage.removeItem('crm_deals')
  localStorage.removeItem('crm_tasks')
  localStorage.removeItem('crm_activities')
  showResetConfirm.value = false
  window.location.reload()
}

const stats = [
  { label: '聯絡人', get count() { return contactsStore.contacts.length } },
  { label: '公司', get count() { return companiesStore.companies.length } },
  { label: '商機', get count() { return dealsStore.deals.length } },
  { label: '任務', get count() { return tasksStore.tasks.length } },
  { label: '活動紀錄', get count() { return activitiesStore.activities.length } },
]
</script>

<template>
  <div class="max-w-2xl space-y-6">
    <!-- Data Stats -->
    <div class="bg-white rounded-lg shadow p-5">
      <h3 class="text-sm font-semibold text-gray-700 mb-4">資料統計</h3>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div v-for="s in stats" :key="s.label" class="text-center p-3 bg-gray-50 rounded-lg">
          <p class="text-2xl font-bold text-gray-800">{{ s.count }}</p>
          <p class="text-sm text-gray-500">{{ s.label }}</p>
        </div>
      </div>
    </div>

    <!-- Data Management -->
    <div class="bg-white rounded-lg shadow p-5">
      <h3 class="text-sm font-semibold text-gray-700 mb-4">資料管理</h3>
      <div class="space-y-4">
        <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <p class="text-sm font-medium text-gray-800">匯出所有資料</p>
            <p class="text-xs text-gray-500">將所有 CRM 資料匯出為 JSON 檔案</p>
          </div>
          <button @click="exportAll" class="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600">匯出</button>
        </div>

        <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <p class="text-sm font-medium text-gray-800">匯入資料</p>
            <p class="text-xs text-gray-500">從 JSON 備份檔案還原資料</p>
            <p v-if="importStatus === 'success'" class="text-xs text-green-600 mt-1">匯入成功！</p>
            <p v-if="importStatus === 'error'" class="text-xs text-red-600 mt-1">匯入失敗，請確認檔案格式正確</p>
          </div>
          <label class="px-4 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 cursor-pointer">
            匯入
            <input type="file" accept=".json" class="hidden" @change="importAll" />
          </label>
        </div>

        <div class="flex items-center justify-between p-4 bg-red-50 rounded-lg">
          <div>
            <p class="text-sm font-medium text-red-800">重置所有資料</p>
            <p class="text-xs text-red-600">清除所有 CRM 資料並重新載入示範資料</p>
          </div>
          <button @click="showResetConfirm = true" class="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600">重置</button>
        </div>
      </div>
    </div>

    <!-- About -->
    <div class="bg-white rounded-lg shadow p-5">
      <h3 class="text-sm font-semibold text-gray-700 mb-2">關於</h3>
      <p class="text-sm text-gray-500">CRM Demo v1.0 - 純前端客戶關係管理系統</p>
      <p class="text-sm text-gray-500 mt-1">使用 Vue 3 + Tailwind CSS 建構，資料儲存於 localStorage</p>
    </div>

    <ConfirmDialog
      :show="showResetConfirm"
      title="重置所有資料"
      message="確定要清除所有資料嗎？此操作將刪除所有聯絡人、公司、商機、任務及活動紀錄，並重新載入示範資料。"
      @confirm="resetAll"
      @cancel="showResetConfirm = false"
    />
  </div>
</template>
