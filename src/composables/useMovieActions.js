import { useQuasar } from 'quasar'
import { useMoviesStore } from '../stores/movies'

/**
 * Действия над фильмами с подтверждением и уведомлениями.
 * Используется и в таблице, и на странице деталей, чтобы не дублировать
 * одинаковые $q.dialog / $q.notify в двух местах.
 */
export function useMovieActions() {
  const $q = useQuasar()
  const store = useMoviesStore()

  // Сохранение из MovieDialog. Возвращает true, если сервер принял данные
  async function saveMovie(id, data) {
    const ok = id ? await store.updateMovie(id, data) : await store.addMovie(data)
    if (ok) {
      $q.notify({
        type: 'positive',
        message: id ? 'Изменения сохранены' : `Фильм «${data.title}» добавлен`
      })
    } else {
      // диалог остаётся открытым, введённые данные не теряются
      $q.notify({ type: 'negative', message: store.error || 'Не удалось сохранить' })
    }
    return ok
  }

  // Удаление одного или нескольких фильмов. Promise<boolean>: true — удалено
  function confirmDelete(movies) {
    const list = Array.isArray(movies) ? movies : [movies]
    const message =
      list.length === 1
        ? `Удалить фильм «${list[0].title}»? Действие нельзя отменить.`
        : `Удалить выбранные фильмы (${list.length})? Действие нельзя отменить.`

    return new Promise((resolve) => {
      $q.dialog({
        title: 'Удаление',
        message,
        cancel: { label: 'Отмена', flat: true },
        ok: { label: 'Удалить', color: 'negative', icon: 'delete' },
        persistent: true
      })
        .onOk(async () => {
          const ok = await store.removeMovies(list.map((m) => m.id))
          $q.notify({
            type: ok ? 'positive' : 'negative',
            message: ok
              ? list.length === 1 ? 'Фильм удалён' : `Удалено фильмов: ${list.length}`
              : store.error || 'Не удалось удалить'
          })
          resolve(ok)
        })
        .onCancel(() => resolve(false))
    })
  }

  return { saveMovie, confirmDelete }
}
