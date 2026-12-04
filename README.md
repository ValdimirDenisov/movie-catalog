# Кинотека — итоговый проект (Vue 3 + Quasar)

Личный каталог фильмов: список с поиском, фильтрами и сортировкой, добавление / редактирование / удаление,
страница деталей, статистика, учебный вход в систему, светлая и тёмная тема.

Главная сущность — **фильм**: название, режиссёр, жанр, год выхода, длительность, статус «просмотрен»,
дата просмотра, моя оценка, описание. Все данные вымышленные.

## Стек

- Vue 3 (Composition API, `<script setup>`), Quasar v2 (Quasar CLI with Vite, режим SPA)
- Vue Router (hash-режим), Pinia (Setup Stores), Axios
- JSON Server 0.17.4 — учебный REST API

## Запуск

Нужен Node.js 22.12+ (или 24+).

```bash
npm install
```

Затем в **двух терминалах**:

```bash
# Терминал 1 — API на http://localhost:3000
npm run api

# Терминал 2 — приложение (адрес и порт будут показаны в терминале)
npm run dev
```

Сборка для публикации: `npm run build` (результат — `dist/spa`).

## Учебная учётная запись

| Логин   | Пароль     |
|---------|------------|
| `admin` | `admin123` |

Пользователь хранится в `db.json` → `users`. Проверка пароля на клиенте — только для учебных целей.

## Структура

```
src/
├── constants.js              жанры, границы года и оценки
├── services/                 HTTP-слой (единственное место, где известен адрес API)
│   ├── api.js                экземпляр Axios + errorMessage()
│   ├── moviesApi.js          GET / GET by id / POST / PATCH / DELETE /movies
│   └── authApi.js            учебная проверка логина
├── stores/
│   ├── index.js              подключение Pinia (Quasar)
│   ├── movies.js             фильмы: state, getters, actions (Setup Store)
│   └── auth.js               авторизация, флаг входа в localStorage
├── composables/
│   ├── useLocalStorage.js    реактивное значение в localStorage (тема + флаг входа)
│   ├── useMovieFormat.js     подписи и цвета: жанр, длительность, дата, оценка
│   └── useMovieActions.js    сохранение и удаление с $q.dialog / $q.notify
├── components/
│   ├── MovieDialog.vue       q-dialog с формой и правилами проверки
│   ├── MovieCard.vue         карточка фильма для мобильного режима таблицы
│   ├── GenreBadge.vue        цветной бейдж жанра
│   ├── StatCard.vue          карточка показателя на главной
│   └── ErrorState.vue        ошибка запроса + кнопка «Повторить»
├── layouts/
│   ├── MainLayout.vue        q-layout: шапка, меню, тема, выход, баннер ошибок
│   └── AuthLayout.vue        макет страницы входа
├── pages/
│   ├── LoginPage.vue         /login
│   ├── IndexPage.vue         /            — сводка
│   ├── MoviesPage.vue        /movies      — q-table / сетка карточек
│   ├── MoviePage.vue         /movies/:id  — детали фильма
│   ├── StatsPage.vue         /stats       — статистика на q-tabs
│   └── ErrorNotFound.vue     всё остальное
└── router/
    ├── routes.js             именованные маршруты, meta.requiresAuth
    └── index.js              router.beforeEach — защита страниц
```

## Соответствие требованиям

| Требование | Где реализовано |
|---|---|
| **3.1** `<script setup>` во всех компонентах, 5 компонентов | `src/components/*` |
| props с типом и обязательностью, события через `defineEmits` | `MovieCard` (`edit`, `delete`), `ErrorState` (`retry`), `MovieDialog` (`save` + `defineModel`) |
| `computed`, `ref` | фильтры и счётчики в `MoviesPage`, getters в `stores/movies.js` |
| Собственные composables в отдельных файлах | `useLocalStorage` (store авторизации + тема), `useMovieFormat` (5 мест), `useMovieActions` (таблица + детали) |
| **3.2** Quasar CLI, `q-layout` / `q-header` / `q-drawer` / `q-page-container` / `q-page` | `MainLayout.vue` |
| 3+ страницы кроме входа и 404 | главная, каталог, детали, статистика |
| Адаптивная сетка `col-12 col-sm-… col-md-…` | все страницы, форма в диалоге |
| Разное отображение на мобильном и десктопе | `q-table :grid="$q.screen.lt.md"` + `MovieCard` |
| **3.3** `q-table`: сортировка, поиск, пагинация | `MoviesPage.vue` |
| Добавление/редактирование через `q-dialog` с `rules` | `MovieDialog.vue` |
| Подтверждение удаления `$q.dialog`, уведомления `$q.notify` | `useMovieActions.js` |
| **3.4** Именованные маршруты, параметр `/movies/:id`, страница деталей | `routes.js`, `MoviePage.vue` |
| `router-link` / `:to` и программная навигация `useRouter()` | ссылки в таблице и меню; переход после удаления, входа и выхода |
| **3.5** Pinia Setup Store: state, getters (`total`, `watchedCount`, `averageRating`, `genreStats`, `topRated`, …), actions | `stores/movies.js` |
| `storeToRefs` | все страницы и макет |
| **3.6** Axios, полный CRUD в `src/services` | `moviesApi.js` |
| Состояния загрузки и ошибки, повтор, форма не закрывается при ошибке | `loading` в таблице, скелеты, `ErrorState`, `MovieDialog` закрывает родитель только при успехе |
| **3.7** Форма из 9 полей: `q-input` (текст, число, textarea), `q-select`, `q-toggle`, `q-date` | `MovieDialog.vue` |
| Зависимые правила | дата и оценка обязательны только если «просмотрен»; дата просмотра не раньше года выхода и не в будущем |
| Вход, Pinia-store авторизации, `beforeEach` + `meta.requiresAuth`, возврат на исходный адрес | `stores/auth.js`, `router/index.js`, `LoginPage.vue` (`?redirect=`) |
| **3.8 (бонус)** Тёмная тема через `$q.dark.set`, `q-tabs` / `q-tab-panels` | `MainLayout.vue`, `StatsPage.vue` |

## Сценарий демонстрации

1. Открыть `/#/movies/2` без входа → перенаправление на вход → после входа возврат на `/movies/2`.
2. Каталог: поиск («Ланской», «Фантастика»), фильтр по жанру и статусу, сортировка по колонкам, пагинация.
3. Добавить фильм: пустая форма → ошибки; включить «просмотрен» → дата и оценка стали обязательными;
   дата раньше года выхода → ошибка. Сохранить → уведомление.
4. Изменить фильм (PATCH), открыть детали, удалить с подтверждением → переход к списку.
5. Остановить `npm run api` → попытка сохранить: уведомление об ошибке, диалог не закрылся;
   «Обновить данные» в баннере после запуска API снова загружает список.
6. DevTools → мобильный режим: таблица превращается в карточки, меню скрывается.
7. Статистика на вкладках, переключение темы, выход из системы.
