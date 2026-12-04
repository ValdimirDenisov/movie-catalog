import { api } from './api'

// CRUD для ресурса /movies

export async function getMovies() {
  const { data } = await api.get('/movies')
  return data
}

export async function getMovie(id) {
  const { data } = await api.get(`/movies/${id}`)
  return data
}

export async function createMovie(movie) {
  const { data } = await api.post('/movies', movie)
  return data
}

export async function patchMovie(id, changes) {
  const { data } = await api.patch(`/movies/${id}`, changes)
  return data
}

export async function deleteMovie(id) {
  await api.delete(`/movies/${id}`)
}
