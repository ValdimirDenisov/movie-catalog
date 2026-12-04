<script setup>
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useMoviesStore } from '../stores/movies'
import { useMovieFormat } from '../composables/useMovieFormat'

const store = useMoviesStore()
const { genreStats, decadeStats, topRated, total, loaded, movies } = storeToRefs(store)
const { ratingColor, formatDuration } = useMovieFormat()

const tab = ref('genres')

const maxDecadeCount = computed(() => Math.max(1, ...decadeStats.value.map((d) => d.count)))

// Режиссёры, у которых в каталоге больше одного фильма
const directors = computed(() => {
  const map = new Map()
  for (const m of movies.value) {
    const item = map.get(m.director) || { name: m.director, count: 0, minutes: 0 }
    item.count++
    item.minutes += m.duration || 0
    map.set(m.director, item)
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
})
</script>

<template>
  <q-page padding>
    <div class="text-h5 q-mb-md">Статистика</div>

    <q-card flat bordered>
      <q-tabs
        v-model="tab"
        align="justify"
        active-color="primary"
        indicator-color="primary"
        narrow-indicator
        outside-arrows
        mobile-arrows
      >
        <q-tab name="genres" icon="category" label="Жанры" />
        <q-tab name="decades" icon="date_range" label="Десятилетия" />
        <q-tab name="directors" icon="person" label="Режиссёры" />
        <q-tab name="top" icon="emoji_events" label="Топ" />
      </q-tabs>

      <q-separator />

      <q-inner-loading :showing="!loaded" label="Загрузка данных…" />

      <q-tab-panels v-model="tab" animated>
        <!-- Жанры -->
        <q-tab-panel name="genres">
          <q-list separator>
            <q-item v-for="g in genreStats" :key="g.value">
              <q-item-section avatar>
                <q-avatar :color="g.color" text-color="white" size="36px">{{ g.count }}</q-avatar>
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ g.label }}</q-item-label>
                <q-item-label caption>Просмотрено {{ g.watched }} из {{ g.count }}</q-item-label>
                <q-linear-progress
                  :value="g.watched / g.count"
                  :color="g.color"
                  rounded
                  size="8px"
                  class="q-mt-xs"
                />
              </q-item-section>
              <q-item-section side>
                <q-badge v-if="g.averageRating" :color="ratingColor(g.averageRating)">
                  <q-icon name="star" size="12px" class="q-mr-xs" />{{ g.averageRating }}
                </q-badge>
                <span v-else class="text-caption text-grey-6">нет оценок</span>
              </q-item-section>
            </q-item>
          </q-list>
        </q-tab-panel>

        <!-- Десятилетия -->
        <q-tab-panel name="decades">
          <div v-for="d in decadeStats" :key="d.decade" class="row items-center q-mb-sm">
            <div class="col-3 col-sm-2 text-weight-medium">{{ d.label }}</div>
            <div class="col">
              <q-linear-progress :value="d.count / maxDecadeCount" size="22px" color="primary" rounded>
                <div class="absolute-full flex flex-center">
                  <q-badge color="white" text-color="primary" :label="d.count" />
                </div>
              </q-linear-progress>
            </div>
          </div>
          <div class="text-caption text-grey-7 q-mt-md">Всего фильмов: {{ total }}</div>
        </q-tab-panel>

        <!-- Режиссёры -->
        <q-tab-panel name="directors">
          <q-list separator>
            <q-item v-for="d in directors" :key="d.name">
              <q-item-section avatar><q-icon name="person" color="primary" /></q-item-section>
              <q-item-section>
                <q-item-label>{{ d.name }}</q-item-label>
                <q-item-label caption>Общая длительность: {{ formatDuration(d.minutes) }}</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-chip dense color="primary" text-color="white" :label="`${d.count} фильм.`" />
              </q-item-section>
            </q-item>
          </q-list>
        </q-tab-panel>

        <!-- Топ -->
        <q-tab-panel name="top">
          <q-list v-if="topRated.length" separator>
            <q-item
              v-for="(m, index) in topRated"
              :key="m.id"
              clickable
              :to="{ name: 'movie', params: { id: m.id } }"
            >
              <q-item-section avatar>
                <q-avatar color="amber-8" text-color="white" size="32px">{{ index + 1 }}</q-avatar>
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ m.title }}</q-item-label>
                <q-item-label caption>{{ m.director }}, {{ m.year }}</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-badge :color="ratingColor(m.rating)">
                  <q-icon name="star" size="12px" class="q-mr-xs" />{{ m.rating }}
                </q-badge>
              </q-item-section>
            </q-item>
          </q-list>
          <div v-else class="text-grey-7">Пока нет фильмов с оценкой 8 и выше.</div>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>
  </q-page>
</template>
