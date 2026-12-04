<template>
  <div class="fullscreen bg-primary text-white text-center q-pa-md flex flex-center">
    <div>
      <div style="font-size: 30vh; line-height: 1">404</div>

      <div class="text-h4 q-mt-md" style="opacity: 0.6">Такой страницы нет</div>

      <q-btn
        class="q-mt-xl"
        color="white"
        text-color="primary"
        unelevated
        :to="{ name: 'home' }"
        label="На главную"
        icon="home"
        no-caps
      />
    </div>
  </div>
</template>
