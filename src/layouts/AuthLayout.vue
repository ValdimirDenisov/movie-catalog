<script setup>
import { useQuasar } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage'

// Тема применяется и на странице входа — тот же ключ, что в MainLayout
const $q = useQuasar()
$q.dark.set(useLocalStorage('movie-catalog:dark', false).value)
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
