<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: String,
  type: { type: String, default: 'default' },
})

const colorMap = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  lead: 'bg-blue-100 text-blue-800',
  high: 'bg-red-100 text-red-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
}

const labelMap = {
  active: '活躍',
  inactive: '停用',
  lead: '潛在',
  high: '高',
  medium: '中',
  low: '低',
  pending: '待處理',
  in_progress: '進行中',
  completed: '已完成',
}

const colorClass = computed(() => colorMap[props.status] || 'bg-gray-100 text-gray-800')
const label = computed(() => labelMap[props.status] || props.status)
</script>

<template>
  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" :class="colorClass">
    {{ label }}
  </span>
</template>
