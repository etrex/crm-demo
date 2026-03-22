<script setup>
import { onMounted } from 'vue'
import AppLayout from './components/layout/AppLayout.vue'
import { seedData } from './composables/useSeedData'

onMounted(() => {
  seedData()
})
</script>

<template>
  <AppLayout>
    <router-view />
  </AppLayout>
</template>
