const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    // meta родителя наследуется всеми дочерними маршрутами
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'home', component: () => import('@/pages/IndexPage.vue') },
      { path: 'movies', name: 'movies', component: () => import('@/pages/MoviesPage.vue') },
      {
        path: 'movies/:id(\\d+)',
        name: 'movie',
        component: () => import('@/pages/MoviePage.vue'),
        props: (route) => ({ id: Number(route.params.id) })
      },
      { path: 'stats', name: 'stats', component: () => import('@/pages/StatsPage.vue') }
    ]
  },

  {
    path: '/login',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [{ path: '', name: 'login', component: () => import('@/pages/LoginPage.vue') }]
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    name: 'not-found',
    component: () => import('@/pages/ErrorNotFound.vue')
  }
]

export default routes
