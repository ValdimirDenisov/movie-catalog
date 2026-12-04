<script setup>
import { ref, onMounted, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useMoviesStore } from '../stores/movies'
import { useAuthStore } from '../stores/auth'
import { useLocalStorage } from '../composables/useLocalStorage'
import ErrorState from '../components/ErrorState.vue'

const $q = useQuasar()
const router = useRouter()
const moviesStore = useMoviesStore()
const authStore = useAuthStore()
const { error, busy, loading, total, toWatchCount } = storeToRefs(moviesStore)
const { displayName } = storeToRefs(authStore)

const leftDrawerOpen = ref(false)

const menu = [
  { label: 'Главная', icon: 'home', to: { name: 'home' }, exact: true },
  { label: 'Фильмы', icon: 'movie', to: { name: 'movies' } },
  { label: 'Статистика', icon: 'insights', to: { name: 'stats' } }
]

/* ---------- тёмная тема (сохраняется между запусками) ---------- */
const dark = useLocalStorage('movie-catalog:dark', false)
watch(dark, (value) => $q.dark.set(value), { immediate: true })

/* ---------- данные загружаются один раз для всех страниц ---------- */
onMounted(() => {
  if (!moviesStore.loaded) moviesStore.loadMovies()
})

function logout() {
  $q.dialog({
    title: 'Выход',
    message: 'Выйти из учётной записи?',
    cancel: { label: 'Отмена', flat: true },
    ok: { label: 'Выйти', color: 'primary' }
  }).onOk(() => {
    authStore.logout()
    moviesStore.reset()
    $q.notify({ type: 'info', message: 'Вы вышли из системы' })
    router.push({ name: 'login' }) // программная навигация
  })
}
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Меню"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />

        <q-toolbar-title class="row items-center no-wrap">
          <q-icon name="theaters" class="q-mr-sm" />
          Кинотека
        </q-toolbar-title>

        <q-btn
          flat
          round
          dense
          :icon="dark ? 'light_mode' : 'dark_mode'"
          :aria-label="dark ? 'Светлая тема' : 'Тёмная тема'"
          @click="dark = !dark"
        >
          <q-tooltip>{{ dark ? 'Светлая тема' : 'Тёмная тема' }}</q-tooltip>
        </q-btn>

        <q-btn-dropdown flat no-caps dense class="q-ml-sm" icon="account_circle">
          <template #label>
            <span class="gt-xs q-ml-xs">{{ displayName }}</span>
          </template>
          <q-list style="min-width: 200px">
            <q-item>
              <q-item-section>
                <q-item-label>{{ displayName }}</q-item-label>
                <q-item-label caption>Учебная учётная запись</q-item-label>
              </q-item-section>
            </q-item>
            <q-separator />
            <q-item clickable v-close-popup @click="logout">
              <q-item-section avatar><q-icon name="logout" /></q-item-section>
              <q-item-section>Выйти</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered :width="240">
      <q-list padding>
        <q-item-label header>Навигация</q-item-label>
        <q-item
          v-for="item in menu"
          :key="item.label"
          clickable
          :to="item.to"
          :exact="item.exact"
          active-class="text-primary text-weight-medium"
        >
          <q-item-section avatar><q-icon :name="item.icon" /></q-item-section>
          <q-item-section>{{ item.label }}</q-item-section>
          <q-item-section v-if="item.to.name === 'movies' && total" side>
            <q-badge color="primary" :label="total" />
          </q-item-section>
        </q-item>
      </q-list>

      <q-separator class="q-my-sm" />

      <div class="q-px-md text-caption text-grey-7">
        <q-icon name="bookmark_border" /> В планах: {{ toWatchCount }}
      </div>
    </q-drawer>

    <q-page-container>
      <!-- Общий баннер ошибок: кнопка повторяет только GET, не POST/DELETE -->
      <div v-if="error" class="q-pa-md q-pb-none">
        <ErrorState
          :message="error"
          :busy="loading"
          retry-label="Обновить данные"
          @retry="moviesStore.loadMovies()"
        />
      </div>
      <q-linear-progress v-if="busy" indeterminate color="accent" class="absolute-top" />
      <router-view />
    </q-page-container>
  </q-layout>
</template>
