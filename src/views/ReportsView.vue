<script setup>
import { computed } from 'vue'
import { Bar, Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js'
import { useDealsStore, DEAL_STAGES } from '../stores/deals'
import { useContactsStore } from '../stores/contacts'
import { useTasksStore } from '../stores/tasks'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend)

const dealsStore = useDealsStore()
const contactsStore = useContactsStore()
const tasksStore = useTasksStore()

function formatCurrency(val) {
  return new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', maximumFractionDigits: 0 }).format(val)
}

// Pipeline value by stage
const pipelineData = computed(() => ({
  labels: DEAL_STAGES.map(s => s.label),
  datasets: [{
    label: '金額 (NT$)',
    data: DEAL_STAGES.map(s => dealsStore.deals.filter(d => d.stage === s.id).reduce((sum, d) => sum + (d.value || 0), 0)),
    backgroundColor: ['#94a3b8', '#60a5fa', '#facc15', '#fb923c', '#4ade80', '#f87171'],
    borderRadius: 6,
  }],
}))

// Win/Loss ratio
const winLossData = computed(() => {
  const won = dealsStore.deals.filter(d => d.stage === 'closed_won').length
  const lost = dealsStore.deals.filter(d => d.stage === 'closed_lost').length
  const active = dealsStore.deals.filter(d => !['closed_won', 'closed_lost'].includes(d.stage)).length
  return {
    labels: ['成交', '失敗', '進行中'],
    datasets: [{
      data: [won, lost, active],
      backgroundColor: ['#4ade80', '#f87171', '#60a5fa'],
    }],
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true } },
}

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: 'bottom' } },
}

// Top deals
const topDeals = computed(() =>
  [...dealsStore.deals]
    .sort((a, b) => (b.value || 0) - (a.value || 0))
    .slice(0, 5)
)

// Summary stats
const totalPipelineValue = computed(() => dealsStore.deals.reduce((sum, d) => sum + (d.value || 0), 0))
const avgDealSize = computed(() => {
  const len = dealsStore.deals.length
  return len ? Math.round(totalPipelineValue.value / len) : 0
})
const winRate = computed(() => {
  const closed = dealsStore.deals.filter(d => ['closed_won', 'closed_lost'].includes(d.stage))
  if (!closed.length) return 0
  const won = closed.filter(d => d.stage === 'closed_won').length
  return Math.round((won / closed.length) * 100)
})

// Task completion
const taskCompletion = computed(() => {
  const total = tasksStore.tasks.length
  if (!total) return 0
  const done = tasksStore.tasks.filter(t => t.status === 'completed').length
  return Math.round((done / total) * 100)
})
</script>

<template>
  <div class="space-y-6">
    <!-- Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white rounded-lg shadow p-5">
        <p class="text-sm text-gray-500">管線總金額</p>
        <p class="text-xl font-bold text-gray-800">{{ formatCurrency(totalPipelineValue) }}</p>
      </div>
      <div class="bg-white rounded-lg shadow p-5">
        <p class="text-sm text-gray-500">平均商機金額</p>
        <p class="text-xl font-bold text-gray-800">{{ formatCurrency(avgDealSize) }}</p>
      </div>
      <div class="bg-white rounded-lg shadow p-5">
        <p class="text-sm text-gray-500">成交率</p>
        <p class="text-xl font-bold text-green-600">{{ winRate }}%</p>
      </div>
      <div class="bg-white rounded-lg shadow p-5">
        <p class="text-sm text-gray-500">任務完成率</p>
        <p class="text-xl font-bold text-blue-600">{{ taskCompletion }}%</p>
      </div>
    </div>

    <!-- Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white rounded-lg shadow p-5">
        <h3 class="text-sm font-semibold text-gray-700 mb-4">各階段商機金額</h3>
        <div class="h-72">
          <Bar :data="pipelineData" :options="chartOptions" />
        </div>
      </div>
      <div class="bg-white rounded-lg shadow p-5">
        <h3 class="text-sm font-semibold text-gray-700 mb-4">成交/失敗比例</h3>
        <div class="h-72">
          <Doughnut :data="winLossData" :options="doughnutOptions" />
        </div>
      </div>
    </div>

    <!-- Top Deals -->
    <div class="bg-white rounded-lg shadow p-5">
      <h3 class="text-sm font-semibold text-gray-700 mb-4">最大商機 TOP 5</h3>
      <table class="min-w-full">
        <thead>
          <tr class="text-left text-xs text-gray-500 border-b">
            <th class="pb-2">排名</th>
            <th class="pb-2">商機名稱</th>
            <th class="pb-2">公司</th>
            <th class="pb-2">金額</th>
            <th class="pb-2">階段</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(deal, idx) in topDeals" :key="deal.id" class="text-sm border-b last:border-0">
            <td class="py-2 font-semibold text-gray-600">{{ idx + 1 }}</td>
            <td class="py-2 text-gray-800">{{ deal.title }}</td>
            <td class="py-2 text-gray-500">{{ deal.companyName }}</td>
            <td class="py-2 font-semibold text-blue-600">{{ formatCurrency(deal.value) }}</td>
            <td class="py-2">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" :class="DEAL_STAGES.find(s => s.id === deal.stage)?.color || ''">
                {{ DEAL_STAGES.find(s => s.id === deal.stage)?.label || deal.stage }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
