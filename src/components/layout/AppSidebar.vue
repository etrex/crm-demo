<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const menuItems = [
  { path: '/', label: '儀表板', icon: '📊' },
  { path: '/contacts', label: '聯絡人', icon: '👤' },
  { path: '/companies', label: '公司', icon: '🏢' },
  { path: '/deals', label: '商機', icon: '💰' },
  { path: '/tasks', label: '任務', icon: '✅' },
  { path: '/reports', label: '報表', icon: '📈' },
  { path: '/settings', label: '設定', icon: '⚙️' },
]

const currentPath = computed(() => route.path)
</script>

<template>
  <aside class="w-60 bg-slate-900 text-white min-h-screen flex flex-col">
    <div class="p-5 border-b border-slate-700">
      <h1 class="text-xl font-bold tracking-wide">💼 CRM 系統</h1>
    </div>
    <nav class="flex-1 py-4">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="flex items-center gap-3 px-5 py-3 text-sm transition-colors hover:bg-slate-800"
        :class="{ 'bg-slate-800 text-blue-400 border-r-2 border-blue-400': currentPath === item.path }"
      >
        <span class="text-lg">{{ item.icon }}</span>
        <span>{{ item.label }}</span>
      </router-link>
    </nav>
    <div class="p-4 border-t border-slate-700 text-xs text-slate-500">
      CRM Demo v1.0
    </div>
  </aside>
</template>
