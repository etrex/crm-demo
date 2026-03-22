import { defineStore } from 'pinia'
import { useLocalStorage } from '../composables/useLocalStorage'

export const useCompaniesStore = defineStore('companies', () => {
  const companies = useLocalStorage('crm_companies', [])

  function addCompany(company) {
    companies.value.push({
      ...company,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      createdAt: new Date().toISOString(),
    })
  }

  function updateCompany(id, data) {
    const idx = companies.value.findIndex(c => c.id === id)
    if (idx !== -1) {
      companies.value[idx] = { ...companies.value[idx], ...data }
    }
  }

  function deleteCompany(id) {
    companies.value = companies.value.filter(c => c.id !== id)
  }

  function getCompany(id) {
    return companies.value.find(c => c.id === id)
  }

  return { companies, addCompany, updateCompany, deleteCompany, getCompany }
})
