<script setup>
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import { useDealsStore } from '../../stores/deals'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const dealsStore = useDealsStore()

const chartData = computed(() => {
  const wonDeals = dealsStore.deals.filter(d => d.stage === 'closed_won')
  const months = []
  const values = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    months.push(`${d.getMonth() + 1}月`)
    const monthRevenue = wonDeals
      .filter(deal => deal.createdAt && deal.createdAt.startsWith(key))
      .reduce((sum, deal) => sum + (deal.value || 0), 0)
    values.push(monthRevenue)
  }
  return {
    labels: months,
    datasets: [{
      label: '營收 (NT$)',
      data: values,
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      tension: 0.4,
    }],
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true } },
}
</script>

<template>
  <div class="bg-white rounded-lg shadow p-5">
    <h3 class="text-sm font-semibold text-gray-700 mb-4">營收趨勢</h3>
    <div class="h-64">
      <Line :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>
