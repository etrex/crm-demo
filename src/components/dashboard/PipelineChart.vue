<script setup>
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'
import { useDealsStore, DEAL_STAGES } from '../../stores/deals'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const dealsStore = useDealsStore()

const chartData = computed(() => ({
  labels: DEAL_STAGES.map(s => s.label),
  datasets: [{
    label: '商機數量',
    data: DEAL_STAGES.map(s => dealsStore.deals.filter(d => d.stage === s.id).length),
    backgroundColor: ['#94a3b8', '#60a5fa', '#facc15', '#fb923c', '#4ade80', '#f87171'],
    borderRadius: 6,
  }],
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
}
</script>

<template>
  <div class="bg-white rounded-lg shadow p-5">
    <h3 class="text-sm font-semibold text-gray-700 mb-4">銷售管線</h3>
    <div class="h-64">
      <Bar :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>
