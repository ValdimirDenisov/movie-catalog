<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [Number, String], required: true },
  icon: { type: String, required: true },
  color: { type: String, default: 'primary' },
  caption: { type: String, default: '' }
})
</script>

<template>
  <q-card flat bordered class="full-height">
    <q-item class="q-py-md">
      <q-item-section avatar>
        <q-avatar :color="color" text-color="white" :icon="icon" />
      </q-item-section>
      <q-item-section>
        <q-item-label class="text-h5 text-weight-bold">{{ value }}</q-item-label>
        <q-item-label caption>{{ label }}</q-item-label>
        <q-item-label v-if="caption" caption class="text-grey-6">{{ caption }}</q-item-label>
      </q-item-section>
    </q-item>
  </q-card>
</template>
