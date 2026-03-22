import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'Dashboard', component: () => import('../views/DashboardView.vue'), meta: { title: '儀表板', icon: 'dashboard' } },
  { path: '/contacts', name: 'Contacts', component: () => import('../views/ContactsView.vue'), meta: { title: '聯絡人', icon: 'contacts' } },
  { path: '/contacts/:id', name: 'ContactDetail', component: () => import('../views/ContactDetailView.vue'), meta: { title: '聯絡人詳情', hidden: true } },
  { path: '/companies', name: 'Companies', component: () => import('../views/CompaniesView.vue'), meta: { title: '公司', icon: 'companies' } },
  { path: '/deals', name: 'Deals', component: () => import('../views/DealsView.vue'), meta: { title: '商機', icon: 'deals' } },
  { path: '/tasks', name: 'Tasks', component: () => import('../views/TasksView.vue'), meta: { title: '任務', icon: 'tasks' } },
  { path: '/reports', name: 'Reports', component: () => import('../views/ReportsView.vue'), meta: { title: '報表', icon: 'reports' } },
  { path: '/settings', name: 'Settings', component: () => import('../views/SettingsView.vue'), meta: { title: '設定', icon: 'settings' } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
