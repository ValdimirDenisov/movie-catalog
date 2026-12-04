import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '../composables/useLocalStorage'
import { errorMessage } from '../services/api'
import { login as loginRequest } from '../services/authApi'

/**
 * Учебная авторизация.
 * В localStorage хранится только флаг входа — объект пользователя без пароля.
 */
export const useAuthStore = defineStore('auth', () => {
  /* ---------- state ---------- */
  const user = useLocalStorage('movie-catalog:user', null)
  const loading = ref(false)
  const error = ref('')

  /* ---------- getters ---------- */
  const isAuthenticated = computed(() => !!user.value)
  const displayName = computed(() => user.value?.name || user.value?.username || '')

  /* ---------- actions ---------- */
  async function login(username, password) {
    loading.value = true
    error.value = ''
    try {
      const found = await loginRequest(username.trim(), password)
      if (!found) {
        error.value = 'Неверный логин или пароль'
        return false
      }
      user.value = found
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      loading.value = false
    }
  }

  function logout() {
    user.value = null
  }

  return { user, loading, error, isAuthenticated, displayName, login, logout }
})
