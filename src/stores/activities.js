import { defineStore } from 'pinia'
import { useLocalStorage } from '../composables/useLocalStorage'

export const useActivitiesStore = defineStore('activities', () => {
  const activities = useLocalStorage('crm_activities', [])

  function addActivity(activity) {
    activities.value.unshift({
      ...activity,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      timestamp: new Date().toISOString(),
    })
    if (activities.value.length > 200) {
      activities.value = activities.value.slice(0, 200)
    }
  }

  function getActivitiesByEntity(entityType, entityId) {
    return activities.value.filter(a => a.entityType === entityType && a.entityId === entityId)
  }

  return { activities, addActivity, getActivitiesByEntity }
})
