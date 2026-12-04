<script setup>
import { reactive, computed, watch, ref, nextTick } from 'vue'
import { GENRES, MIN_YEAR, MAX_YEAR, MIN_RATING, MAX_RATING } from '../constants'

/**
 * Диалог добавления / редактирования фильма.
 * Ничего не сохраняет сам: отдаёт данные родителю через событие save.
 * Закрывает окно тоже родитель — только после успешного ответа сервера.
 */
const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  // null — режим добавления, объект — режим редактирования
  movie: { type: Object, default: null },
  saving: { type: Boolean, default: false }
})

const emit = defineEmits(['save'])

const formRef = ref(null)

const emptyForm = () => ({
  title: '',
  director: '',
  genre: null,
  year: null,
  duration: null,
  watched: false,
  watchedAt: '',
  rating: null,
  description: ''
})

const form = reactive(emptyForm())

const isEdit = computed(() => !!props.movie)
const dialogTitle = computed(() => (isEdit.value ? 'Редактирование фильма' : 'Новый фильм'))

// При каждом открытии заполняем форму копией записи (или пустыми значениями)
watch(show, async (open) => {
  if (!open) return
  Object.assign(form, emptyForm(), props.movie ? { ...props.movie } : {})
  form.watchedAt = form.watchedAt || ''
  await nextTick()
  formRef.value?.resetValidation()
})

/* ---------- правила проверки ---------- */
const today = () => new Date().toISOString().slice(0, 10)

const required = (v) => (v !== null && v !== undefined && String(v).trim() !== '') || 'Обязательное поле'

const rules = {
  title: [required, (v) => v.trim().length <= 100 || 'Не более 100 символов'],
  director: [required, (v) => v.trim().length >= 3 || 'Минимум 3 символа'],
  genre: [(v) => !!v || 'Выберите жанр'],
  year: [
    required,
    (v) => Number.isInteger(Number(v)) || 'Год — целое число',
    (v) => (v >= MIN_YEAR && v <= MAX_YEAR) || `От ${MIN_YEAR} до ${MAX_YEAR}`
  ],
  duration: [
    required,
    (v) => (Number.isInteger(Number(v)) && v >= 1 && v <= 600) || 'От 1 до 600 минут'
  ],
  // Зависимые правила: обязательны только для просмотренного фильма
  watchedAt: [
    (v) => !form.watched || !!v || 'Укажите дату просмотра',
    (v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v) || 'Формат ГГГГ-ММ-ДД',
    (v) => !v || v <= today() || 'Дата не может быть в будущем',
    (v) => !v || !form.year || Number(v.slice(0, 4)) >= Number(form.year) ||
      'Нельзя посмотреть фильм раньше года выхода'
  ],
  rating: [
    (v) => !form.watched || (v !== null && v !== '') || 'Поставьте оценку просмотренному фильму',
    (v) => v === null || v === '' || (v >= MIN_RATING && v <= MAX_RATING) ||
      `Оценка от ${MIN_RATING} до ${MAX_RATING}`
  ]
}

// q-date: запрещаем выбирать дни в будущем и раньше года выхода
function dateOptions(date) {
  const iso = date.replaceAll('/', '-')
  if (iso > today()) return false
  if (form.year && Number(iso.slice(0, 4)) < Number(form.year)) return false
  return true
}

// Если изменили год выхода, перепроверяем дату просмотра
const watchedAtRef = ref(null)
watch(() => form.year, () => {
  if (form.watchedAt) watchedAtRef.value?.validate()
})

function onSubmit() {
  if (props.saving) return
  emit('save', {
    title: form.title.trim(),
    director: form.director.trim(),
    genre: form.genre,
    year: Number(form.year),
    duration: Number(form.duration),
    watched: form.watched,
    // для непросмотренного фильма дата и оценка не имеют смысла
    watchedAt: form.watched ? form.watchedAt : null,
    rating: form.watched ? Number(form.rating) : null,
    description: form.description.trim()
  })
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="width: 640px; max-width: 95vw">
      <q-form ref="formRef" greedy @submit="onSubmit">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">{{ dialogTitle }}</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup :disable="saving" aria-label="Закрыть" />
        </q-card-section>

        <q-card-section class="q-gutter-y-sm">
          <div class="row q-col-gutter-md">
            <q-input
              v-model="form.title"
              class="col-12 col-sm-7"
              label="Название *"
              outlined
              autofocus
              counter
              maxlength="100"
              :rules="rules.title"
              :disable="saving"
            />
            <q-select
              v-model="form.genre"
              class="col-12 col-sm-5"
              :options="GENRES"
              label="Жанр *"
              outlined
              emit-value
              map-options
              :rules="rules.genre"
              :disable="saving"
            />
          </div>

          <q-input
            v-model="form.director"
            label="Режиссёр *"
            outlined
            :rules="rules.director"
            :disable="saving"
          />

          <div class="row q-col-gutter-md">
            <q-input
              v-model.number="form.year"
              class="col-12 col-sm-6"
              type="number"
              label="Год выхода *"
              outlined
              :min="MIN_YEAR"
              :max="MAX_YEAR"
              :rules="rules.year"
              :disable="saving"
            />
            <q-input
              v-model.number="form.duration"
              class="col-12 col-sm-6"
              type="number"
              label="Длительность, мин *"
              outlined
              min="1"
              max="600"
              :rules="rules.duration"
              :disable="saving"
            />
          </div>

          <q-toggle
            v-model="form.watched"
            label="Я посмотрел(а) этот фильм"
            color="positive"
            :disable="saving"
          />

          <!-- Поля, зависящие от переключателя «просмотрен» -->
          <div v-if="form.watched" class="row q-col-gutter-md">
            <q-input
              ref="watchedAtRef"
              v-model="form.watchedAt"
              class="col-12 col-sm-6"
              label="Дата просмотра *"
              outlined
              mask="####-##-##"
              placeholder="ГГГГ-ММ-ДД"
              :rules="rules.watchedAt"
              :disable="saving"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                    <q-date
                      v-model="form.watchedAt"
                      mask="YYYY-MM-DD"
                      first-day-of-week="1"
                      :options="dateOptions"
                    >
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Готово" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
            <q-input
              v-model.number="form.rating"
              class="col-12 col-sm-6"
              type="number"
              label="Моя оценка (1–10) *"
              outlined
              :min="MIN_RATING"
              :max="MAX_RATING"
              :rules="rules.rating"
              :disable="saving"
            >
              <template #prepend>
                <q-icon name="star" color="amber" />
              </template>
            </q-input>
          </div>

          <q-input
            v-model="form.description"
            type="textarea"
            label="Описание"
            outlined
            autogrow
            maxlength="500"
            counter
            :disable="saving"
          />
        </q-card-section>

        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn flat label="Отмена" v-close-popup :disable="saving" />
          <q-btn
            color="primary"
            label="Сохранить"
            type="submit"
            icon="save"
            :loading="saving"
            :disable="saving"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>
