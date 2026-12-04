import axios from 'axios'

// Единственное место, где известен адрес сервера.
// Компоненты и store не знают baseURL.
export const api = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 5000
})

// Превращает ошибку Axios в понятное пользователю сообщение
export function errorMessage(error) {
  if (error.response) {
    const { status } = error.response
    if (status === 404) return 'Запись не найдена на сервере (HTTP 404)'
    if (status >= 500) return `Ошибка сервера: HTTP ${status}`
    return `Сервер отклонил запрос: HTTP ${status}`
  }
  if (error.code === 'ECONNABORTED') {
    return 'Сервер не ответил вовремя. Попробуйте ещё раз.'
  }
  return 'Не удалось связаться с сервером. Проверьте, что запущен API (npm run api).'
}
