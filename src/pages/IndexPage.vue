<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useMoviesStore } from '../stores/movies'
import { useAuthStore } from '../stores/auth'
import { useMovieFormat } from '../composables/useMovieFormat'
import StatCard from '../components/StatCard.vue'
import GenreBadge from '../components/GenreBadge.vue'

const store = useMoviesStore()
const { movies, total, watchedCount, toWatchCount, averageRating, totalWatchedMinutes, topRated, loaded } =
  storeToRefs(store)
const { displayName } = storeToRefs(useAuthStore())
const { formatDuration, ratingColor } = useMovieFormat()

const watchedHours = computed(() => Math.round(totalWatchedMinutes.value / 60))

// Что посмотреть: самые свежие фильмы, которые ещё не просмотрены
const watchlist = computed(() =>
  movies.value
    .filter((m) => !m.watched)
    .sort((a, b) => b.year - a.year)
    .slice(0, 5)
)

const progress = computed(() => (total.value ? watchedCount.value / total.value : 0))
</script>

<template>
  <q-page padding>
    <div class="row items-center q-mb-md q-col-gutter-sm">
      <div class="col-12 col-sm">
        <div class="text-h5">Здравствуйте, {{ displayName }}!</div>
        <div class="text-grey-7">Сводка по вашему каталогу фильмов</div>
      </div>
      <div class="col-12 col-sm-auto">
        <q-btn color="primary" icon="movie" label="Открыть каталог" :to="{ name: 'movies' }" />
      </div>
    </div>

    <template v-if="loaded">
      <div class="row q-col-gutter-md q-mb-md">
        <div class="col-12 col-sm-6 col-md-3">
          <StatCard label="Фильмов в каталоге" :value="total" icon="movie" color="primary" />
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <StatCard
            label="Просмотрено"
            :value="watchedCount"
            icon="check_circle"
            color="positive"
            :caption="`≈ ${watchedHours} ч у экрана`"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <StatCard label="Хочу посмотреть" :value="toWatchCount" icon="bookmark" color="orange" />
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <StatCard label="Средняя оценка" :value="averageRating || '—'" icon="star" color="amber-8" />
        </div>
      </div>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <div class="row items-center q-mb-sm">
            <div class="text-subtitle1">Прогресс просмотра</div>
            <q-space />
            <div class="text-caption">{{ watchedCount }} из {{ total }}</div>
          </div>
          <q-linear-progress :value="progress" color="positive" size="12px" rounded />
        </q-card-section>
      </q-card>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-6">
          <q-card flat bordered class="full-height">
            <q-card-section class="text-subtitle1">
              <q-icon name="bookmark" color="orange" /> Посмотреть в ближайшее время
            </q-card-section>
            <q-list separator>
              <q-item
                v-for="movie in watchlist"
                :key="movie.id"
                clickable
                :to="{ name: 'movie', params: { id: movie.id } }"
              >
                <q-item-section>
                  <q-item-label>{{ movie.title }}</q-item-label>
                  <q-item-label caption>
                    {{ movie.year }} · {{ formatDuration(movie.duration) }}
                  </q-item-label>
                </q-item-section>
                <q-item-section side><GenreBadge :genre="movie.genre" /></q-item-section>
              </q-item>
              <q-item v-if="!watchlist.length">
                <q-item-section class="text-grey-7">Все фильмы просмотрены 🎉</q-item-section>
              </q-item>
            </q-list>
          </q-card>
        </div>

        <div class="col-12 col-md-6">
          <q-card flat bordered class="full-height">
            <q-card-section class="text-subtitle1">
              <q-icon name="emoji_events" color="amber-8" /> Лучшие по моей оценке
            </q-card-section>
            <q-list separator>
              <q-item
                v-for="movie in topRated.slice(0, 5)"
                :key="movie.id"
                clickable
                :to="{ name: 'movie', params: { id: movie.id } }"
              >
                <q-item-section>
                  <q-item-label>{{ movie.title }}</q-item-label>
                  <q-item-label caption>{{ movie.director }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-badge :color="ratingColor(movie.rating)">
                    <q-icon name="star" size="12px" class="q-mr-xs" />{{ movie.rating }}
                  </q-badge>
                </q-item-section>
              </q-item>
              <q-item v-if="!topRated.length">
                <q-item-section class="text-grey-7">Пока нет фильмов с высокой оценкой</q-item-section>
              </q-item>
            </q-list>
          </q-card>
        </div>
      </div>
    </template>

    <!-- Пока данные не загружены — заглушки-скелеты -->
    <div v-else class="row q-col-gutter-md">
      <div v-for="n in 4" :key="n" class="col-12 col-sm-6 col-md-3">
        <q-skeleton height="88px" />
      </div>
    </div>
  </q-page>
</template>
