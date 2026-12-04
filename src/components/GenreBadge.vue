<script setup>
import { computed } from 'vue'
import { useMovieFormat } from '../composables/useMovieFormat'

const props = defineProps({
  genre: { type: String, required: true }
})

const { genreLabel, genreColor } = useMovieFormat()
const label = computed(() => genreLabel(props.genre))
const color = computed(() => genreColor(props.genre))
</script>

<template>
  <q-badge :color="color" :label="label" class="q-px-sm q-py-xs" />
</template>
