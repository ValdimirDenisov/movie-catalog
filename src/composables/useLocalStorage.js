import { ref, watch } from 'vue'

/**
 * Реактивное значение, которое сохраняется в localStorage.
 * По условиям проекта используется только для темы интерфейса
 * и флага входа — данные фильмов идут через API.
 *
 * @param {string} key ключ в localStorage
 * @param {*} defaultValue значение, если в хранилище ничего нет или там мусор
 */
export function useLocalStorage(key, defaultValue) {
  const data = ref(defaultValue)

  try {
    const saved = localStorage.getItem(key)
    if (saved !== null) {
      data.value = JSON.parse(saved)
    }
  } catch (e) {
    console.warn('Не удалось прочитать', key, e)
  }

  watch(
    data,
    (value) => {
      try {
        if (value === null || value === undefined) {
          localStorage.removeItem(key)
        } else {
          localStorage.setItem(key, JSON.stringify(value))
        }
      } catch (e) {
        console.warn('Не удалось сохранить', key, e)
      }
    },
    { deep: true }
  )

  return data
}
