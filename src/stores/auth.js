import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

const TOKEN_KEY = 'token'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')

  const isAuthenticated = computed(() => !!token.value)

  function setToken(newToken) {
    token.value = newToken || ''
    if (newToken) {
      localStorage.setItem(TOKEN_KEY, newToken)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  }

  function logout() {
    setToken('')
  }

  function getAuthHeader() {
    return token.value ? `Bearer ${token.value}` : ''
  }

  return {
    token,
    isAuthenticated,
    setToken,
    logout,
    getAuthHeader,
  }
})
