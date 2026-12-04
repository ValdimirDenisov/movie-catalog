import { api } from './api'

/**
 * Учебная проверка логина и пароля.
 * JSON Server не умеет настоящую аутентификацию, поэтому ищем пользователя
 * по имени и сравниваем пароль на клиенте. В реальном проекте так делать нельзя:
 * пароль проверяет сервер, а клиент получает токен.
 *
 * @returns пользователь без пароля или null, если логин/пароль неверны
 */
export async function login(username, password) {
  const { data } = await api.get('/users', { params: { username } })
  const user = data.find((u) => u.username === username && u.password === password)
  if (!user) return null
  return { id: user.id, username: user.username, name: user.name }
}
