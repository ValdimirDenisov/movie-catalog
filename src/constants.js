// Жанры: value хранится в db.json, label и color используются в интерфейсе
export const GENRES = [
  { value: 'drama', label: 'Драма', color: 'indigo' },
  { value: 'comedy', label: 'Комедия', color: 'amber-8' },
  { value: 'thriller', label: 'Триллер', color: 'deep-orange' },
  { value: 'scifi', label: 'Фантастика', color: 'cyan-8' },
  { value: 'adventure', label: 'Приключения', color: 'green-7' },
  { value: 'animation', label: 'Мультфильм', color: 'pink-5' },
  { value: 'documentary', label: 'Документальный', color: 'brown-5' },
  { value: 'horror', label: 'Ужасы', color: 'grey-8' }
]

// Первый в истории публичный киносеанс — 1895 год
export const MIN_YEAR = 1895
export const MAX_YEAR = new Date().getFullYear() + 5

export const MIN_RATING = 1
export const MAX_RATING = 10

// Оценка, начиная с которой фильм считается «рекомендуемым»
export const GOOD_RATING = 8
