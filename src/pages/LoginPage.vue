<script setup>
import { reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '../stores/auth'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { loading, error } = storeToRefs(auth)

const form = reactive({ username: '', password: '' })
const showPassword = ref(false)

const rules = {
  username: [(v) => !!v.trim() || 'Введите логин'],
  password: [
    (v) => !!v || 'Введите пароль',
    (v) => v.length >= 4 || 'Пароль не короче 4 символов'
  ]
}

// Возвращаем пользователя на адрес, с которого его перенаправил beforeEach.
// Принимаем только внутренние пути, чтобы ?redirect= нельзя было подменить на чужой сайт.
function redirectTarget() {
  const target = route.query.redirect
  if (typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')) {
    return target
  }
  return { name: 'home' }
}

async function onSubmit() {
  const ok = await auth.login(form.username, form.password)
  if (!ok) {
    $q.notify({ type: 'negative', message: error.value })
    return
  }
  $q.notify({ type: 'positive', message: `Добро пожаловать, ${auth.displayName}!` })
  router.replace(redirectTarget())
}
</script>

<template>
  <q-page class="flex flex-center q-pa-md">
    <q-card class="login-card" flat bordered>
      <q-card-section class="text-center q-pt-lg">
        <q-avatar size="64px" color="primary" text-color="white" icon="theaters" />
        <div class="text-h5 q-mt-md">Кинотека</div>
        <div class="text-caption text-grey-7">Личный каталог фильмов</div>
      </q-card-section>

      <q-form greedy @submit="onSubmit">
        <q-card-section class="q-gutter-y-sm">
          <q-input
            v-model="form.username"
            label="Логин"
            outlined
            autofocus
            autocomplete="username"
            :rules="rules.username"
            :disable="loading"
          >
            <template #prepend><q-icon name="person" /></template>
          </q-input>

          <q-input
            v-model="form.password"
            label="Пароль"
            outlined
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            :rules="rules.password"
            :disable="loading"
          >
            <template #prepend><q-icon name="lock" /></template>
            <template #append>
              <q-icon
                :name="showPassword ? 'visibility_off' : 'visibility'"
                class="cursor-pointer"
                :aria-label="showPassword ? 'Скрыть пароль' : 'Показать пароль'"
                @click="showPassword = !showPassword"
              />
            </template>
          </q-input>

          <q-banner v-if="error" dense rounded class="bg-red-1 text-negative">
            {{ error }}
          </q-banner>
        </q-card-section>

        <q-card-actions class="q-px-md q-pb-md">
          <q-btn
            type="submit"
            color="primary"
            label="Войти"
            icon="login"
            class="full-width"
            size="md"
            :loading="loading"
          />
        </q-card-actions>
      </q-form>

      <q-separator />
      <q-card-section class="text-caption text-grey-7 text-center">
        Учебная учётная запись: <b>admin</b> / <b>admin123</b>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<style scoped>
.login-card {
  width: 100%;
  max-width: 400px;
}
</style>
