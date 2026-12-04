<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useMoviesStore } from '../stores/movies'
import { useMovieFormat } from '../composables/useMovieFormat'
import { useMovieActions } from '../composables/useMovieActions'
import MovieDialog from '../components/MovieDialog.vue'
import GenreBadge from '../components/GenreBadge.vue'
import ErrorState from '../components/ErrorState.vue'

// id приходит из маршрута /movies/:id через props: route → Number
const props = defineProps({
  id: { type: Number, required: true }
})

const router = useRouter()
const store = useMoviesStore()
const { saving, busy } = storeToRefs(store)
const { formatDuration, formatDate, ratingColor, statusLabel } = useMovieFormat()
const { saveMovie, confirmDelete } = useMovieActions()

const movie = computed(() => store.getById(props.id))

/* ---------- перечитываем запись с сервера при открытии / смене id ---------- */
const status = ref('loading') // 'loading' | 'ok' | 'not-found' | 'error'

async function fetchMovie() {
  status.value = 'loading'
  status.value = await store.loadMovie(props.id)
}
watch(() => props.id, fetchMovie, { immediate: true })

/* ---------- соседние записи для навигации «назад / вперёд» ---------- */
const sortedIds = computed(() =>
  [...store.movies].sort((a, b) => a.title.localeCompare(b.title)).map((m) => m.id)
)
const position = computed(() => sortedIds.value.indexOf(props.id))
const prevId = computed(() => sortedIds.value[position.value - 1])
const nextId = computed(() => sortedIds.value[position.value + 1])

/* ---------- характеристики для списка ---------- */
const details = computed(() => {
  const m = movie.value
  if (!m) return []
  return [
    { icon: 'person', label: 'Режиссёр', value: m.director },
    { icon: 'calendar_today', label: 'Год выхода', value: m.year },
    { icon: 'schedule', label: 'Длительность', value: formatDuration(m.duration) },
    { icon: m.watched ? 'check_circle' : 'bookmark_border', label: 'Статус', value: statusLabel(m) },
    ...(m.watched ? [{ icon: 'event', label: 'Дата просмотра', value: formatDate(m.watchedAt) }] : [])
  ]
})

/* ---------- редактирование и удаление ---------- */
const dialogOpen = ref(false)

async function onSave(data) {
  const ok = await saveMovie(props.id, data)
  if (ok) dialogOpen.value = false
}

async function onDelete() {
  const ok = await confirmDelete(movie.value)
  // программная навигация: после удаления возвращаемся к списку
  if (ok) router.push({ name: 'movies' })
}

function goBack() {
  // если пришли из приложения — назад по истории, иначе в каталог
  if (window.history.state?.back) router.back()
  else router.push({ name: 'movies' })
}
</script>

<template>
  <q-page padding>
    <div class="row items-center q-mb-md q-gutter-sm">
      <q-btn flat icon="arrow_back" label="Назад" no-caps @click="goBack" />
      <q-space />
      <q-btn
        flat
        round
        icon="chevron_left"
        aria-label="Предыдущий фильм"
        :disable="prevId === undefined"
        :to="prevId !== undefined ? { name: 'movie', params: { id: prevId } } : undefined"
      />
      <q-btn
        flat
        round
        icon="chevron_right"
        aria-label="Следующий фильм"
        :disable="nextId === undefined"
        :to="nextId !== undefined ? { name: 'movie', params: { id: nextId } } : undefined"
      />
    </div>

    <!-- Загрузка (если записи ещё нет в store) -->
    <q-card v-if="status === 'loading' && !movie" flat bordered>
      <q-card-section>
        <q-skeleton type="text" width="60%" height="40px" />
        <q-skeleton type="text" width="40%" />
        <q-skeleton height="160px" class="q-mt-md" />
      </q-card-section>
    </q-card>

    <!-- Запись не найдена -->
    <q-card v-else-if="status === 'not-found'" flat bordered class="text-center q-pa-lg">
      <q-icon name="movie_filter" size="64px" color="grey-5" />
      <div class="text-h6 q-mt-md">Фильм #{{ id }} не найден</div>
      <div class="text-grey-7 q-mb-md">Возможно, он был удалён.</div>
      <q-btn color="primary" label="К каталогу" :to="{ name: 'movies' }" />
    </q-card>

    <!-- Ошибка сети и нет данных для показа -->
    <ErrorState
      v-else-if="status === 'error' && !movie"
      :message="store.error || 'Не удалось загрузить фильм'"
      @retry="fetchMovie"
    />

    <!-- Детали фильма -->
    <div v-else-if="movie" class="row q-col-gutter-md">
      <div class="col-12 col-md-8">
        <q-card flat bordered class="full-height">
          <q-card-section>
            <div class="row items-center q-gutter-sm q-mb-sm">
              <GenreBadge :genre="movie.genre" />
              <q-badge outline color="grey-7" :label="movie.year" />
            </div>
            <div class="text-h4 text-weight-medium">{{ movie.title }}</div>
            <div class="text-subtitle1 text-grey-7">реж. {{ movie.director }}</div>
          </q-card-section>

          <q-card-section>
            <div class="text-overline text-grey-7">Описание</div>
            <p class="text-body1 q-mb-none">
              {{ movie.description || 'Описание не заполнено.' }}
            </p>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right">
            <q-btn
              flat
              color="primary"
              icon="edit"
              label="Редактировать"
              :disable="busy"
              @click="dialogOpen = true"
            />
            <q-btn
              flat
              color="negative"
              icon="delete"
              label="Удалить"
              :disable="busy"
              @click="onDelete"
            />
          </q-card-actions>
        </q-card>
      </div>

      <div class="col-12 col-md-4">
        <q-card flat bordered class="q-mb-md">
          <q-card-section class="text-center">
            <div class="text-overline text-grey-7">Моя оценка</div>
            <template v-if="movie.watched">
              <div class="text-h3 text-weight-bold" :class="`text-${ratingColor(movie.rating)}`">
                {{ movie.rating }}<span class="text-h6 text-grey-6">/10</span>
              </div>
              <q-rating
                :model-value="movie.rating"
                :max="10"
                size="18px"
                color="amber"
                icon="star_border"
                icon-selected="star"
                readonly
              />
            </template>
            <div v-else class="text-grey-7 q-py-sm">
              Фильм ещё не просмотрен
            </div>
          </q-card-section>
        </q-card>

        <q-card flat bordered>
          <q-list separator>
            <q-item v-for="item in details" :key="item.label">
              <q-item-section avatar><q-icon :name="item.icon" color="primary" /></q-item-section>
              <q-item-section>
                <q-item-label caption>{{ item.label }}</q-item-label>
                <q-item-label>{{ item.value }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>
    </div>

    <MovieDialog v-model="dialogOpen" :movie="movie" :saving="saving" @save="onSave" />
  </q-page>
</template>
