import { defineStore } from 'pinia'
import { useLocalStorage } from '../composables/useLocalStorage'

export const useContactsStore = defineStore('contacts', () => {
  const contacts = useLocalStorage('crm_contacts', [])

  function addContact(contact) {
    contacts.value.push({
      ...contact,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }

  function updateContact(id, data) {
    const idx = contacts.value.findIndex(c => c.id === id)
    if (idx !== -1) {
      contacts.value[idx] = { ...contacts.value[idx], ...data, updatedAt: new Date().toISOString() }
    }
  }

  function deleteContact(id) {
    contacts.value = contacts.value.filter(c => c.id !== id)
  }

  function getContact(id) {
    return contacts.value.find(c => c.id === id)
  }

  return { contacts, addContact, updateContact, deleteContact, getContact }
})
