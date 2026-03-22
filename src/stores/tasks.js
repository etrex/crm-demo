import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useLocalStorage } from '../composables/useLocalStorage'

export const useTasksStore = defineStore('tasks', () => {
  const tasks = useLocalStorage('crm_tasks', [])

  const todayTasks = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    return tasks.value.filter(t => t.dueDate === today && t.status !== 'completed')
  })

  const overdueTasks = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    return tasks.value.filter(t => t.dueDate < today && t.status !== 'completed')
  })

  function addTask(task) {
    tasks.value.push({
      ...task,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      createdAt: new Date().toISOString(),
    })
  }

  function updateTask(id, data) {
    const idx = tasks.value.findIndex(t => t.id === id)
    if (idx !== -1) {
      tasks.value[idx] = { ...tasks.value[idx], ...data }
    }
  }

  function deleteTask(id) {
    tasks.value = tasks.value.filter(t => t.id !== id)
  }

  function toggleTask(id) {
    const task = tasks.value.find(t => t.id === id)
    if (task) {
      task.status = task.status === 'completed' ? 'pending' : 'completed'
    }
  }

  return { tasks, todayTasks, overdueTasks, addTask, updateTask, deleteTask, toggleTask }
})
