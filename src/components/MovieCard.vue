<script setup>
import { useMovieFormat } from '../composables/useMovieFormat'
import GenreBadge from './GenreBadge.vue'

/**
 * Карточка фильма для мобильного (grid) режима таблицы.
 * Сама ничего не меняет — сообщает родителю о действиях через события.
 */
defineProps({
  movie: { type: Object, required: true },
  disabled: { type: Boolean, default: false }
})

const emit = defineEmits(['edit', 'delete'])

const { formatDuration, ratingColor, statusLabel } = useMovieFormat()
</script>

<template>
  <q-card flat bordered class="full-height column">
    <q-card-section class="q-pb-xs">
      <div class="row items-start no-wrap q-gutter-x-sm">
        <div class="col">
          <div class="text-subtitle1 text-weight-medium ellipsis-2-lines">{{ movie.title }}</div>
          <div class="text-caption text-grey-7">{{ movie.director }} · {{ movie.year }}</div>
        </div>
        <q-badge
          v-if="movie.watched"
          :color="ratingColor(movie.rating)"
          class="text-body2 q-px-sm"
        >
          <q-icon name="star" size="14px" class="q-mr-xs" />{{ movie.rating }}
        </q-badge>
      </div>
    </q-card-section>

    <q-card-section class="q-py-xs row items-center q-gutter-sm">
      <GenreBadge :genre="movie.genre" />
      <span class="text-caption">
        <q-icon name="schedule" size="14px" /> {{ formatDuration(movie.duration) }}
      </span>
      <q-chip
        dense
        square
        :icon="movie.watched ? 'check_circle' : 'bookmark_border'"
        :color="movie.watched ? 'positive' : 'blue-grey-2'"
        :text-color="movie.watched ? 'white' : 'blue-grey-9'"
        :label="statusLabel(movie)"
      />
    </q-card-section>

    <q-space />
    <q-separator />

    <q-card-actions align="right">
      <q-btn
        flat
        dense
        icon="visibility"
        label="Подробнее"
        :to="{ name: 'movie', params: { id: movie.id } }"
      />
      <q-btn
        flat
        round
        dense
        icon="edit"
        color="primary"
        aria-label="Редактировать"
        :disable="disabled"
        @click="emit('edit', movie)"
      />
      <q-btn
        flat
        round
        dense
        icon="delete"
        color="negative"
        aria-label="Удалить"
        :disable="disabled"
        @click="emit('delete', movie)"
      />
    </q-card-actions>
  </q-card>
</template>
