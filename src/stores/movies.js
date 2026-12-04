import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { GENRES, GOOD_RATING } from '../constants'
import { errorMessage } from '../services/api'
import { getMovies, getMovie, createMovie, patchMovie, deleteMovie } from '../services/moviesApi'

/**
 * Единый источник данных о фильмах (Setup Store).
 * ref      → state
 * computed → getters
 * function → actions
 */
export const useMoviesStore = defineStore('movies', () => {
  /* ---------- state ---------- */
  const movies = ref([])
  const loading = ref(false) // идёт чтение списка
  const saving = ref(false) // идёт запись (POST / PATCH / DELETE)
  const loaded = ref(false) // список хотя бы раз успешно загружен
  const error = ref('') // текст последней ошибки

  /* ---------- getters ---------- */
  const total = computed(() => movies.value.length)

  const watchedMovies = computed(() => movies.value.filter((m) => m.watched))
  const watchedCount = computed(() => watchedMovies.value.length)
  const toWatchCount = computed(() => total.value - watchedCount.value)

  const averageRating = computed(() => {
    const rated = watchedMovies.value.filter((m) => m.rating)
    if (!rated.length) return 0
    const sum = rated.reduce((acc, m) => acc + m.rating, 0)
    return Math.round((sum / rated.length) * 10) / 10
  })

  const totalWatchedMinutes = computed(() =>
    watchedMovies.value.reduce((acc, m) => acc + (m.duration || 0), 0)
  )

  const topRated = computed(() =>
    watchedMovies.value
      .filter((m) => m.rating >= GOOD_RATING)
      .sort((a, b) => b.rating - a.rating || a.title.localeCompare(b.title))
  )

  // Статистика по каждому жанру: сколько фильмов, сколько просмотрено, средняя оценка
  const genreStats = computed(() =>
    GENRES.map((genre) => {
      const list = movies.value.filter((m) => m.genre === genre.value)
      const rated = list.filter((m) => m.watched && m.rating)
      const avg = rated.length ? rated.reduce((acc, m) => acc + m.rating, 0) / rated.length : 0
      return {
        ...genre,
        count: list.length,
        watched: list.filter((m) => m.watched).length,
        averageRating: Math.round(avg * 10) / 10
      }
    }).filter((g) => g.count > 0)
  )

  // Группировка по десятилетиям: «2010-е», «2020-е»…
  const decadeStats = computed(() => {
    const map = new Map()
    for (const m of movies.value) {
      const decade = Math.floor(m.year / 10) * 10
      map.set(decade, (map.get(decade) || 0) + 1)
    }
    return [...map.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([decade, count]) => ({ decade, label: `${decade}-е`, count }))
  })

  // Getter с параметром: возвращает функцию поиска по id
  const getById = computed(() => (id) => movies.value.find((m) => m.id === id))

  const busy = computed(() => loading.value || saving.value)

  /* ---------- actions ---------- */
  async function loadMovies() {
    if (busy.value) return false
    loading.value = true
    error.value = ''
    try {
      movies.value = await getMovies()
      loaded.value = true
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      loading.value = false
    }
  }

  // Перечитать одну запись с сервера (страница деталей).
  // Возвращает 'ok' | 'not-found' | 'error'
  async function loadMovie(id) {
    try {
      const fresh = await getMovie(id)
      upsert(fresh)
      return 'ok'
    } catch (e) {
      if (e.response?.status === 404) {
        movies.value = movies.value.filter((m) => m.id !== id)
        return 'not-found'
      }
      error.value = errorMessage(e)
      return 'error'
    }
  }

  function upsert(movie) {
    const index = movies.value.findIndex((m) => m.id === movie.id)
    if (index === -1) movies.value.push(movie)
    else movies.value.splice(index, 1, movie)
  }

  // Общая обёртка для всех операций записи: флаг saving, ошибка, результат true/false
  async function mutate(task) {
    if (busy.value) return false
    saving.value = true
    error.value = ''
    try {
      await task()
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      saving.value = false
    }
  }

  function addMovie(movie) {
    return mutate(async () => {
      const created = await createMovie(movie)
      movies.value.push(created)
    })
  }

  function updateMovie(id, changes) {
    return mutate(async () => {
      const updated = await patchMovie(id, changes)
      upsert(updated)
    })
  }

  function removeMovies(ids) {
    return mutate(async () => {
      for (const id of ids) {
        await deleteMovie(id)
        // убираем сразу после успешного DELETE: если следующий запрос упадёт,
        // интерфейс всё равно покажет реальное состояние сервера
        movies.value = movies.value.filter((m) => m.id !== id)
      }
    })
  }

  function removeMovie(id) {
    return removeMovies([id])
  }

  // Очистка при выходе из системы
  function reset() {
    movies.value = []
    loaded.value = false
    error.value = ''
  }

  return {
    movies, loading, saving, loaded, error, busy,
    total, watchedCount, toWatchCount, averageRating, totalWatchedMinutes,
    topRated, genreStats, decadeStats, getById,
    loadMovies, loadMovie, addMovie, updateMovie, removeMovie, removeMovies, reset
  }
})
