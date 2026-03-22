<script setup>
import Modal from './Modal.vue'

defineProps({
  show: Boolean,
  title: { type: String, default: '確認' },
  message: { type: String, default: '確定要執行此操作嗎？' },
})
const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <Modal :show="show" :title="title" size="sm" @close="emit('cancel')">
    <p class="text-gray-600">{{ message }}</p>
    <template #footer>
      <div class="flex justify-end gap-3">
        <button @click="emit('cancel')" class="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">取消</button>
        <button @click="emit('confirm')" class="px-4 py-2 text-sm text-white bg-red-500 rounded-lg hover:bg-red-600">確認</button>
      </div>
    </template>
  </Modal>
</template>
