<script setup>
import { computed } from 'vue'
import { useContactsStore } from '../stores/contacts'
import { useDealsStore } from '../stores/deals'
import { useTasksStore } from '../stores/tasks'
import { useActivitiesStore } from '../stores/activities'
import KpiCard from '../components/dashboard/KpiCard.vue'
import PipelineChart from '../components/dashboard/PipelineChart.vue'
import RevenueChart from '../components/dashboard/RevenueChart.vue'

const contactsStore = useContactsStore()
const dealsStore = useDealsStore()
const tasksStore = useTasksStore()
const activitiesStore = useActivitiesStore()

function formatCurrency(val) {
  return new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', maximumFractionDigits: 0 }).format(val)
}

const recentActivities = computed(() => activitiesStore.activities.slice(0, 8))
const upcomingTasks = computed(() =>
  tasksStore.tasks
    .filter(t => t.status !== 'completed')
    .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
    .slice(0, 5)
)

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
  <div class="space-y-6">
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard title="總聯絡人" :value="contactsStore.contacts.length" icon="👤" color="blue" />
      <KpiCard title="進行中商機" :value="dealsStore.activeDeals.length" icon="💰" color="orange" />
      <KpiCard title="總營收" :value="formatCurrency(dealsStore.totalRevenue)" icon="📈" color="green" />
      <KpiCard title="今日任務" :value="tasksStore.todayTasks.length" icon="✅" color="purple" />
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <PipelineChart />
      <RevenueChart />
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white rounded-lg shadow p-5">
        <h3 class="text-sm font-semibold text-gray-700 mb-4">最近活動</h3>
        <div class="space-y-3">
          <div v-for="a in recentActivities" :key="a.id" class="flex items-start gap-3 text-sm">
            <span class="text-lg">{{ typeIcon[a.type] || '📋' }}</span>
            <div class="flex-1">
              <p class="text-gray-700">{{ a.description }}</p>
              <p class="text-xs text-gray-400">{{ a.entityName }} · {{ timeAgo(a.timestamp) }}</p>
            </div>
          </div>
          <p v-if="!recentActivities.length" class="text-gray-400 text-sm">暫無活動</p>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-5">
        <h3 class="text-sm font-semibold text-gray-700 mb-4">即將到期任務</h3>
        <div class="space-y-3">
          <div v-for="t in upcomingTasks" :key="t.id" class="flex items-center gap-3 text-sm">
            <span class="w-2 h-2 rounded-full" :class="{ 'bg-red-500': t.priority === 'high', 'bg-yellow-500': t.priority === 'medium', 'bg-green-500': t.priority === 'low' }"></span>
            <div class="flex-1">
              <p class="text-gray-700">{{ t.title }}</p>
              <p class="text-xs text-gray-400">{{ t.contactName }} · {{ t.dueDate }}</p>
            </div>
          </div>
          <p v-if="!upcomingTasks.length" class="text-gray-400 text-sm">暫無任務</p>
        </div>
      </div>
    </div>
  </div>
</template>
