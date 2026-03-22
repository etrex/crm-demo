<script setup>
import { computed, ref } from 'vue'
import { useDealsStore, DEAL_STAGES } from '../../stores/deals'

const dealsStore = useDealsStore()
const emit = defineEmits(['edit-deal'])

const dragDealId = ref(null)

const dealsByStage = computed(() => {
  const map = {}
  DEAL_STAGES.forEach(s => { map[s.id] = dealsStore.deals.filter(d => d.stage === s.id) })
  return map
})

function onDragStart(e, dealId) {
  dragDealId.value = dealId
  e.dataTransfer.effectAllowed = 'move'
}

function onDrop(stageId) {
  if (dragDealId.value) {
    dealsStore.moveToStage(dragDealId.value, stageId)
    dragDealId.value = null
  }
}

function onDragOver(e) {
  e.preventDefault()
  e.dataTransfer.dropEffect = 'move'
}

function formatCurrency(val) {
  return new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', maximumFractionDigits: 0 }).format(val)
}

const stageTotal = (stageId) => {
  return dealsByStage.value[stageId]?.reduce((sum, d) => sum + (d.value || 0), 0) || 0
}
</script>

<template>
  <div class="flex gap-4 overflow-x-auto pb-4">
    <div
      v-for="stage in DEAL_STAGES"
      :key="stage.id"
      class="flex-shrink-0 w-72 bg-gray-100 rounded-lg"
      @dragover="onDragOver"
      @drop="onDrop(stage.id)"
    >
      <div class="p-3 border-b border-gray-200">
        <div class="flex items-center justify-between">
          <span class="text-sm font-semibold text-gray-700">{{ stage.label }}</span>
          <span class="text-xs px-2 py-0.5 rounded-full bg-gray-200 text-gray-600">{{ dealsByStage[stage.id]?.length || 0 }}</span>
        </div>
        <p class="text-xs text-gray-500 mt-1">{{ formatCurrency(stageTotal(stage.id)) }}</p>
      </div>
      <div class="p-2 space-y-2 min-h-[200px]">
        <div
          v-for="deal in dealsByStage[stage.id]"
          :key="deal.id"
          draggable="true"
          @dragstart="onDragStart($event, deal.id)"
          @click="emit('edit-deal', deal)"
          class="bg-white rounded-lg p-3 shadow-sm cursor-grab hover:shadow-md transition-shadow border border-gray-200"
        >
          <h4 class="text-sm font-medium text-gray-800 mb-1">{{ deal.title }}</h4>
          <p class="text-xs text-gray-500">{{ deal.companyName }}</p>
          <div class="flex items-center justify-between mt-2">
            <span class="text-sm font-semibold text-blue-600">{{ formatCurrency(deal.value) }}</span>
            <span class="text-xs text-gray-400">{{ deal.probability }}%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
