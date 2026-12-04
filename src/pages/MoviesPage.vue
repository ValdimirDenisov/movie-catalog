<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { storeToRefs } from 'pinia'
import { useMoviesStore } from '../stores/movies'
import { useMovieFormat } from '../composables/useMovieFormat'
import { useMovieActions } from '../composables/useMovieActions'
import { GENRES } from '../constants'
import MovieDialog from '../components/MovieDialog.vue'
import MovieCard from '../components/MovieCard.vue'
import GenreBadge from '../components/GenreBadge.vue'

const $q = useQuasar()
const store = useMoviesStore()
const { movies, loading, saving, busy, loaded } = storeToRefs(store)
const { genreLabel, formatDuration, ratingColor, statusLabel } = useMovieFormat()
const { saveMovie, confirmDelete } = useMovieActions()

/* ---------- таблица ---------- */
const columns = [
  { name: 'title', label: 'Название', field: 'title', align: 'left', sortable: true },
  { name: 'director', label: 'Режиссёр', field: 'director', align: 'left', sortable: true },
  { name: 'genre', label: 'Жанр', field: 'genre', align: 'left', sortable: true, format: genreLabel },
  { name: 'year', label: 'Год', field: 'year', align: 'center', sortable: true },
  {
    name: 'duration',
    label: 'Длительность',
    field: 'duration',
    align: 'center',
    sortable: true,
    format: formatDuration
  },
  {
    name: 'rating',
    label: 'Оценка',
    field: 'rating',
    align: 'center',
    sortable: true,
    // непросмотренные (rating = null) всегда внизу при сортировке по убыванию
    sort: (a, b) => (a ?? 0) - (b ?? 0)
  },
  { name: 'status', label: 'Статус', field: (row) => statusLabel(row), align: 'center' },
  { name: 'actions', label: 'Действия', field: 'id', align: 'right' }
]

const pagination = ref({ sortBy: 'title', descending: false, page: 1, rowsPerPage: 10 })

/* ---------- поиск и фильтры ---------- */
const search = ref('') // текстовый поиск — встроенный filter q-table
const genreFilter = ref(null)
const statusFilter = ref('all')

const statusOptions = [
  { label: 'Все', value: 'all' },
  { label: 'Просмотрены', value: 'watched' },
  { label: 'В планах', value: 'planned' }
]

// Строки после фильтров по жанру и статусу; текстовый поиск q-table применит сверху
const filteredMovies = computed(() =>
  movies.value.filter((m) => {
    if (genreFilter.value && m.genre !== genreFilter.value) return false
    if (statusFilter.value === 'watched' && !m.watched) return false
    if (statusFilter.value === 'planned' && m.watched) return false
    return true
  })
)

const hasFilters = computed(() => !!search.value || !!genreFilter.value || statusFilter.value !== 'all')

function resetFilters() {
  search.value = ''
  genreFilter.value = null
  statusFilter.value = 'all'
}

/* ---------- выбор строк ---------- */
const selected = ref([])

/* ---------- диалог добавления / редактирования ---------- */
const dialogOpen = ref(false)
const editing = ref(null)

function openAdd() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(movie) {
  editing.value = movie
  dialogOpen.value = true
}

async function onSave(data) {
  const ok = await saveMovie(editing.value?.id, data)
  if (ok) dialogOpen.value = false // при ошибке окно остаётся открытым
}

async function onDelete(movie) {
  const ok = await confirmDelete(movie)
  if (ok) selected.value = selected.value.filter((m) => m.id !== movie.id)
}

async function onDeleteSelected() {
  await confirmDelete(selected.value)
  // удалённые (в том числе частично, если случилась ошибка) убираем из выбора
  selected.value = selected.value.filter((s) => movies.value.some((m) => m.id === s.id))
}

function reload() {
  selected.value = []
  store.loadMovies()
}

const noDataLabel = computed(() => (loaded.value ? 'В каталоге пока нет фильмов' : 'Данные не загружены'))
</script>

<template>
  <q-page padding>
    <div class="row items-center q-mb-md q-col-gutter-sm">
      <div class="col">
        <div class="text-h5">Каталог фильмов</div>
        <div class="text-caption text-grey-7">
          Показано {{ filteredMovies.length }} из {{ movies.length }}
        </div>
      </div>
      <div class="col-auto">
        <q-btn
          color="primary"
          icon="add"
          :label="$q.screen.gt.xs ? 'Добавить фильм' : ''"
          aria-label="Добавить фильм"
          :disable="busy || !loaded"
          @click="openAdd"
        />
      </div>
    </div>

    <!-- Панель фильтров: на телефоне поля идут друг под другом -->
    <q-card flat bordered class="q-mb-md">
      <q-card-section class="row q-col-gutter-sm items-center">
        <q-input
          v-model="search"
          class="col-12 col-md-5"
          dense
          outlined
          clearable
          debounce="300"
          placeholder="Поиск по названию, режиссёру, жанру…"
        >
          <template #prepend><q-icon name="search" /></template>
        </q-input>
        <q-select
          v-model="genreFilter"
          class="col-12 col-sm-6 col-md-3"
          dense
          outlined
          clearable
          emit-value
          map-options
          :options="GENRES"
          label="Жанр"
        />
        <div class="col-12 col-sm-6 col-md-4 row items-center no-wrap">
          <q-btn-toggle
            v-model="statusFilter"
            class="col"
            spread
            no-caps
            unelevated
            toggle-color="primary"
            :options="statusOptions"
          />
          <q-btn
            v-if="hasFilters"
            flat
            round
            dense
            icon="filter_alt_off"
            class="q-ml-xs"
            aria-label="Сбросить фильтры"
            @click="resetFilters"
          >
            <q-tooltip>Сбросить фильтры</q-tooltip>
          </q-btn>
        </div>
      </q-card-section>
    </q-card>

    <!-- На экранах уже md таблица превращается в сетку карточек -->
    <q-table
      v-model:pagination="pagination"
      v-model:selected="selected"
      :rows="filteredMovies"
      :columns="columns"
      row-key="id"
      :filter="search"
      :grid="$q.screen.lt.md"
      :loading="loading"
      :rows-per-page-options="[5, 10, 20, 0]"
      :selection="$q.screen.lt.md ? 'none' : 'multiple'"
      :no-data-label="noDataLabel"
      no-results-label="Ничего не найдено — измените условия поиска"
      rows-per-page-label="Записей на странице"
      flat
      bordered
    >
      <template #top>
        <div class="row items-center full-width q-gutter-sm">
          <div class="text-subtitle1">Фильмы</div>
          <q-space />
          <q-btn
            v-if="selected.length"
            flat
            color="negative"
            icon="delete"
            :label="`Удалить (${selected.length})`"
            :disable="busy"
            @click="onDeleteSelected"
          />
          <q-btn flat round dense icon="refresh" aria-label="Обновить" :disable="busy" @click="reload">
            <q-tooltip>Загрузить заново с сервера</q-tooltip>
          </q-btn>
        </div>
      </template>

      <!-- Десктоп: ячейки таблицы -->
      <template #body-cell-title="props">
        <q-td :props="props">
          <router-link
            :to="{ name: 'movie', params: { id: props.row.id } }"
            class="text-primary text-weight-medium movie-link"
          >
            {{ props.row.title }}
          </router-link>
        </q-td>
      </template>

      <template #body-cell-genre="props">
        <q-td :props="props"><GenreBadge :genre="props.row.genre" /></q-td>
      </template>

      <template #body-cell-rating="props">
        <q-td :props="props">
          <q-badge v-if="props.row.watched" :color="ratingColor(props.row.rating)">
            <q-icon name="star" size="12px" class="q-mr-xs" />{{ props.row.rating }}
          </q-badge>
          <span v-else class="text-grey-6">—</span>
        </q-td>
      </template>

      <template #body-cell-status="props">
        <q-td :props="props">
          <q-icon
            :name="props.row.watched ? 'check_circle' : 'bookmark_border'"
            :color="props.row.watched ? 'positive' : 'grey-6'"
            size="20px"
          >
            <q-tooltip>{{ props.value }}</q-tooltip>
          </q-icon>
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props" class="text-no-wrap">
          <q-btn
            flat
            round
            dense
            icon="visibility"
            aria-label="Подробнее"
            :to="{ name: 'movie', params: { id: props.row.id } }"
          />
          <q-btn
            flat
            round
            dense
            icon="edit"
            color="primary"
            aria-label="Редактировать"
            :disable="busy"
            @click="openEdit(props.row)"
          />
          <q-btn
            flat
            round
            dense
            icon="delete"
            color="negative"
            aria-label="Удалить"
            :disable="busy"
            @click="onDelete(props.row)"
          />
        </q-td>
      </template>

      <!-- Мобильный: карточки -->
      <template #item="props">
        <div class="q-pa-xs col-12 col-sm-6">
          <MovieCard
            :movie="props.row"
            :disabled="busy"
            @edit="openEdit"
            @delete="onDelete"
          />
        </div>
      </template>

      <template #no-data="{ message, icon }">
        <div class="full-width row flex-center text-grey-7 q-gutter-sm q-pa-md">
          <q-icon size="2em" :name="hasFilters ? 'search_off' : icon" />
          <span>{{ message }}</span>
          <q-btn v-if="hasFilters" flat color="primary" label="Сбросить фильтры" @click="resetFilters" />
        </div>
      </template>
    </q-table>

    <MovieDialog v-model="dialogOpen" :movie="editing" :saving="saving" @save="onSave" />
  </q-page>
</template>

<style scoped>
.movie-link {
  text-decoration: none;
}
.movie-link:hover {
  text-decoration: underline;
}
</style>
