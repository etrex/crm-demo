<script setup>
import { ref, computed } from 'vue'
import { useTasksStore } from '../../stores/tasks'

const tasksStore = useTasksStore()
const emit = defineEmits(['select-task'])

const currentDate = ref(new Date())
const year = computed(() => currentDate.value.getFullYear())
const month = computed(() => currentDate.value.getMonth())

function prevMonth() {
  currentDate.value = new Date(year.value, month.value - 1, 1)
}
function nextMonth() {
  currentDate.value = new Date(year.value, month.value + 1, 1)
}

const calendarDays = computed(() => {
  const firstDay = new Date(year.value, month.value, 1).getDay()
  const daysInMonth = new Date(year.value, month.value + 1, 0).getDate()
  const days = []

  for (let i = 0; i < firstDay; i++) days.push(null)
  for (let d = 1; d <= daysInMonth; d++) days.push(d)

  return days
})

function getDateStr(day) {
  if (!day) return ''
  return `${year.value}-${String(month.value + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function getTasksForDay(day) {
  if (!day) return []
  const dateStr = getDateStr(day)
  return tasksStore.tasks.filter(t => t.dueDate === dateStr)
}

const isToday = (day) => {
  if (!day) return false
  const today = new Date()
  return today.getFullYear() === year.value && today.getMonth() === month.value && today.getDate() === day
}

const priorityColor = {
  high: 'bg-red-400',
  medium: 'bg-yellow-400',
  low: 'bg-green-400',
}

const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
</script>

<template>
  <div class="bg-white rounded-lg shadow">
    <div class="flex items-center justify-between px-5 py-4 border-b">
      <button @click="prevMonth" class="p-1 hover:bg-gray-100 rounded text-gray-600">&larr;</button>
      <h3 class="text-sm font-semibold text-gray-700">{{ year }} 年 {{ monthNames[month] }}</h3>
      <button @click="nextMonth" class="p-1 hover:bg-gray-100 rounded text-gray-600">&rarr;</button>
    </div>
    <div class="grid grid-cols-7 text-center text-xs text-gray-500 border-b">
      <div v-for="d in ['日', '一', '二', '三', '四', '五', '六']" :key="d" class="py-2">{{ d }}</div>
    </div>
    <div class="grid grid-cols-7">
      <div
        v-for="(day, idx) in calendarDays"
        :key="idx"
        class="min-h-[80px] border-b border-r p-1 text-xs"
        :class="{ 'bg-blue-50': isToday(day) }"
      >
        <span v-if="day" class="inline-block mb-1 font-medium" :class="{ 'text-blue-600 font-bold': isToday(day) }">{{ day }}</span>
        <div v-for="task in getTasksForDay(day)" :key="task.id" @click="emit('select-task', task)" class="flex items-center gap-1 px-1 py-0.5 rounded cursor-pointer hover:bg-gray-100 truncate">
          <span class="w-1.5 h-1.5 rounded-full flex-shrink-0" :class="priorityColor[task.priority] || 'bg-gray-400'"></span>
          <span class="truncate" :class="{ 'line-through text-gray-400': task.status === 'completed' }">{{ task.title }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
