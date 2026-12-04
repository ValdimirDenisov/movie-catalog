import { GENRES, GOOD_RATING } from '../constants'

/**
 * Общие функции отображения фильма.
 * Используются в таблице, карточке, странице деталей, главной и статистике,
 * чтобы подписи и цвета везде были одинаковыми.
 */
export function useMovieFormat() {
  function genreLabel(value) {
    return GENRES.find((g) => g.value === value)?.label ?? value ?? '—'
  }

  function genreColor(value) {
    return GENRES.find((g) => g.value === value)?.color ?? 'grey'
  }

  // 135 → «2 ч 15 мин»
  function formatDuration(minutes) {
    if (!minutes) return '—'
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    if (!h) return `${m} мин`
    return m ? `${h} ч ${m} мин` : `${h} ч`
  }

  function ratingColor(rating) {
    if (rating === null || rating === undefined) return 'grey'
    if (rating >= GOOD_RATING) return 'positive'
    if (rating >= 6) return 'warning'
    return 'negative'
  }

  // «2024-03-12» → «12.03.2024»
  function formatDate(iso) {
    if (!iso) return '—'
    const [y, m, d] = iso.split('-')
    return `${d}.${m}.${y}`
  }

  function statusLabel(movie) {
    return movie.watched ? 'Просмотрен' : 'Хочу посмотреть'
  }

  return { genreLabel, genreColor, formatDuration, ratingColor, formatDate, statusLabel }
}
