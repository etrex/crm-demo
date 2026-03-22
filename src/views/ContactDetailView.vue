<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useContactsStore } from '../stores/contacts'
import { useDealsStore } from '../stores/deals'
import { useTasksStore } from '../stores/tasks'
import { useActivitiesStore } from '../stores/activities'
import StatusBadge from '../components/common/StatusBadge.vue'

const route = useRoute()
const router = useRouter()
const contactsStore = useContactsStore()
const dealsStore = useDealsStore()
const tasksStore = useTasksStore()
const activitiesStore = useActivitiesStore()

const contact = computed(() => contactsStore.getContact(route.params.id))
const contactDeals = computed(() => dealsStore.deals.filter(d => d.contactId === route.params.id))
const contactTasks = computed(() => tasksStore.tasks.filter(t => t.contactId === route.params.id))
const contactActivities = computed(() => activitiesStore.getActivitiesByEntity('contact', route.params.id))

function formatCurrency(val) {
  return new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', maximumFractionDigits: 0 }).format(val)
}

const typeIcon = { call: '📞', email: '📧', meeting: '🤝', note: '📝' }

function timeAgo(ts) {
  const diff = Date.now() - new Date(ts).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins} 分鐘前`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} 小時前`
  return `${Math.floor(hrs / 24)} 天前`
}
</script>

<template>
  <div v-if="contact" class="space-y-6">
    <div class="flex items-center gap-4">
      <button @click="router.push('/contacts')" class="text-sm text-blue-500 hover:text-blue-700">&larr; 返回聯絡人列表</button>
    </div>

    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-start justify-between">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-2xl font-bold text-blue-600">
            {{ contact.name.charAt(0) }}
          </div>
          <div>
            <h2 class="text-xl font-bold text-gray-800">{{ contact.name }}</h2>
            <p class="text-sm text-gray-500">{{ contact.position }} · {{ contact.companyName }}</p>
            <StatusBadge :status="contact.status" class="mt-1" />
          </div>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-6 mt-6 text-sm">
        <div><span class="text-gray-500">電子郵件：</span><span class="text-gray-800">{{ contact.email }}</span></div>
        <div><span class="text-gray-500">電話：</span><span class="text-gray-800">{{ contact.phone }}</span></div>
        <div><span class="text-gray-500">建立日期：</span><span class="text-gray-800">{{ contact.createdAt?.split('T')[0] }}</span></div>
      </div>
      <div v-if="contact.notes" class="mt-4 text-sm">
        <span class="text-gray-500">備註：</span>
        <p class="text-gray-700 mt-1">{{ contact.notes }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Deals -->
      <div class="bg-white rounded-lg shadow p-5">
        <h3 class="text-sm font-semibold text-gray-700 mb-4">相關商機 ({{ contactDeals.length }})</h3>
        <div class="space-y-3">
          <div v-for="deal in contactDeals" :key="deal.id" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p class="text-sm font-medium text-gray-800">{{ deal.title }}</p>
              <p class="text-xs text-gray-500">{{ deal.stage }}</p>
            </div>
            <span class="text-sm font-semibold text-blue-600">{{ formatCurrency(deal.value) }}</span>
          </div>
          <p v-if="!contactDeals.length" class="text-gray-400 text-sm">暫無商機</p>
        </div>
      </div>

      <!-- Tasks -->
      <div class="bg-white rounded-lg shadow p-5">
        <h3 class="text-sm font-semibold text-gray-700 mb-4">相關任務 ({{ contactTasks.length }})</h3>
        <div class="space-y-3">
          <div v-for="task in contactTasks" :key="task.id" class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <input type="checkbox" :checked="task.status === 'completed'" @change="tasksStore.toggleTask(task.id)" class="rounded" />
            <div class="flex-1">
              <p class="text-sm" :class="{ 'line-through text-gray-400': task.status === 'completed' }">{{ task.title }}</p>
              <p class="text-xs text-gray-500">{{ task.dueDate }}</p>
            </div>
            <StatusBadge :status="task.priority" />
          </div>
          <p v-if="!contactTasks.length" class="text-gray-400 text-sm">暫無任務</p>
        </div>
      </div>
    </div>

    <!-- Activity Timeline -->
    <div class="bg-white rounded-lg shadow p-5">
      <h3 class="text-sm font-semibold text-gray-700 mb-4">活動時間軸</h3>
      <div class="space-y-4">
        <div v-for="a in contactActivities" :key="a.id" class="flex items-start gap-3 border-l-2 border-blue-200 pl-4">
          <span class="text-lg">{{ typeIcon[a.type] || '📋' }}</span>
          <div>
            <p class="text-sm text-gray-700">{{ a.description }}</p>
            <p class="text-xs text-gray-400">{{ timeAgo(a.timestamp) }}</p>
          </div>
        </div>
        <p v-if="!contactActivities.length" class="text-gray-400 text-sm">暫無活動紀錄</p>
      </div>
    </div>
  </div>
  <div v-else class="text-center text-gray-400 py-20">聯絡人不存在</div>
</template>
