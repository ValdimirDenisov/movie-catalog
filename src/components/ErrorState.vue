<script setup>
/**
 * Сообщение об ошибке запроса с кнопкой «Повторить».
 * Повтор выполняет родитель — компонент только сообщает о нажатии.
 */
defineProps({
  message: { type: String, required: true },
  busy: { type: Boolean, default: false },
  retryLabel: { type: String, default: 'Повторить' }
})

const emit = defineEmits(['retry'])
</script>

<template>
  <q-banner rounded class="bg-red-1 text-negative" role="alert">
    <template #avatar>
      <q-icon name="cloud_off" color="negative" />
    </template>
    {{ message }}
    <template #action>
      <q-btn
        flat
        color="negative"
        icon="refresh"
        :label="retryLabel"
        :loading="busy"
        @click="emit('retry')"
      />
    </template>
  </q-banner>
</template>
