import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useLocalStorage } from '../composables/useLocalStorage'

export const DEAL_STAGES = [
  { id: 'lead', label: '潛在客戶', color: 'bg-gray-100 text-gray-800' },
  { id: 'qualified', label: '已確認', color: 'bg-blue-100 text-blue-800' },
  { id: 'proposal', label: '提案中', color: 'bg-yellow-100 text-yellow-800' },
  { id: 'negotiation', label: '談判中', color: 'bg-orange-100 text-orange-800' },
  { id: 'closed_won', label: '成交', color: 'bg-green-100 text-green-800' },
  { id: 'closed_lost', label: '失敗', color: 'bg-red-100 text-red-800' },
]

export const useDealsStore = defineStore('deals', () => {
  const deals = useLocalStorage('crm_deals', [])

  const totalRevenue = computed(() =>
    deals.value.filter(d => d.stage === 'closed_won').reduce((sum, d) => sum + (d.value || 0), 0)
  )

  const activeDeals = computed(() =>
    deals.value.filter(d => !['closed_won', 'closed_lost'].includes(d.stage))
  )

  function addDeal(deal) {
    deals.value.push({
      ...deal,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      createdAt: new Date().toISOString(),
    })
  }

  function updateDeal(id, data) {
    const idx = deals.value.findIndex(d => d.id === id)
    if (idx !== -1) {
      deals.value[idx] = { ...deals.value[idx], ...data }
    }
  }

  function deleteDeal(id) {
    deals.value = deals.value.filter(d => d.id !== id)
  }

  function moveToStage(id, stage) {
    updateDeal(id, { stage })
  }

  return { deals, totalRevenue, activeDeals, addDeal, updateDeal, deleteDeal, moveToStage }
})
