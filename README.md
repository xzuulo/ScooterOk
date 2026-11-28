# ScooterOk API

Учебный backend-проект для сервиса аренды самокатов. REST API позволяет регистрировать пользователей, управлять самокатами, начинать и завершать аренду.

## Технологии

- NestJS 12, TypeScript
- PostgreSQL, TypeORM
- DTO, class-validator, ValidationPipe
- JWT access/refresh-токены, Passport
- Роли USER и ADMIN, RolesGuard
- bcryptjs для хеширования паролей
- Swagger / OpenAPI
- Vitest, Supertest

## Функциональность

- Регистрация и вход по email и паролю.
- Access и refresh JWT, обновление токенов и выход.
- CRUD пользователей и самокатов для администратора.
- Публичный просмотр списка самокатов.
- Начало и завершение аренды авторизованным пользователем.
- Автоматическая смена статуса самоката: `available` / `rented`.
- Запрет повторной аренды занятого самоката и его удаления во время аренды.
- Валидация входящих данных и Swagger-документация.

## Требования

- Node.js 20 или новее
- npm
- PostgreSQL

## Установка и запуск

1. Установить зависимости:

```bash
npm install
```

2. Создать базу данных:

```bash
createdb -U postgres scooter_rental
```

3. Создать файл настроек:

```bash
cp .env.example .env
```

4. Проверить настройки в `.env` и заменить секреты JWT:

```dotenv
PORT=3000
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=scooter_rental
JWT_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
```

Для локального PostgreSQL с peer-аутентификацией в Linux можно использовать:

```dotenv
DATABASE_HOST=/run/postgresql
DATABASE_PASSWORD=
```

5. Запустить приложение:

```bash
npm run start:dev
```

После запуска:

- API: http://localhost:3000
- Swagger UI: http://localhost:3000/api
- OpenAPI JSON: http://localhost:3000/api-json

TypeORM использует `synchronize: true`, поэтому таблицы создаются автоматически. Это настройка для учебной разработки, а не для production.

## Роль администратора

При регистрации каждый пользователь получает роль `USER`. Чтобы назначить администратора, сначала зарегистрируйте его через API, затем выполните:

```bash
psql -U postgres -d scooter_rental -c "UPDATE users SET role='admin' WHERE email='admin@example.com';"
```

После изменения роли нужно заново выполнить вход, чтобы новая роль попала в JWT.

## Основные маршруты

### Авторизация

| Метод | Маршрут | Описание | Доступ |
|---|---|---|---|
| POST | `/users/register` | Регистрация | Все |
| POST | `/auth/login` | Вход, получение access и refresh JWT | Все |
| POST | `/auth/refresh` | Обновление пары токенов | Refresh token |
| POST | `/auth/logout` | Выход | JWT |
| GET | `/auth/profile` | Текущий пользователь | JWT |
| GET | `/auth/admin` | Проверка доступа администратора | ADMIN |

### Пользователи

| Метод | Маршрут | Описание | Доступ |
|---|---|---|---|
| GET | `/users` | Список пользователей | ADMIN |
| GET | `/users/:id` | Пользователь по ID | ADMIN |
| PATCH | `/users/:id` | Обновление пользователя | ADMIN |
| DELETE | `/users/:id` | Удаление пользователя | ADMIN |

### Самокаты

| Метод | Маршрут | Описание | Доступ |
|---|---|---|---|
| GET | `/scooters` | Список самокатов | Все |
| GET | `/scooters/:id` | Самокат по ID | Все |
| POST | `/scooters` | Добавление самоката | ADMIN |
| PATCH | `/scooters/:id` | Обновление модели или цены | ADMIN |
| DELETE | `/scooters/:id` | Удаление свободного самоката | ADMIN |

### Аренды

| Метод | Маршрут | Описание | Доступ |
|---|---|---|---|
| POST | `/rentals` | Начать аренду | JWT |
| GET | `/rentals` | Список аренд | JWT |
| GET | `/rentals/:id` | Аренда по ID | JWT |
| PATCH | `/rentals/:id/finish` | Завершить аренду | JWT |

При создании аренды ID пользователя берётся из JWT, поэтому в теле запроса передаётся только `scooterId`.

## Примеры запросов

### Регистрация

```bash
curl -X POST http://localhost:3000/users/register \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Иван Иванов",
    "email": "ivan@example.com",
    "password": "secret123"
  }'
```

### Вход

```bash
curl -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "ivan@example.com",
    "password": "secret123"
  }'
```

Ответ:

```json
{
  "access_token": "...",
  "refresh_token": "..."
}
```

### Добавление самоката администратором

```bash
curl -X POST http://localhost:3000/scooters \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer ACCESS_TOKEN' \
  -d '{
    "model": "Ninebot Max G30",
    "pricePerMinute": 5
  }'
```

### Начало аренды

```bash
curl -X POST http://localhost:3000/rentals \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer ACCESS_TOKEN' \
  -d '{"scooterId": 1}'
```

### Завершение аренды

```bash
curl -X PATCH http://localhost:3000/rentals/1/finish \
  -H 'Authorization: Bearer ACCESS_TOKEN'
```

## Команды

```bash
npm run start       # запуск
npm run start:dev   # запуск с автоматической перезагрузкой
npm run build       # сборка
npm run start:prod  # запуск собранного приложения
npm run lint        # проверка кода
npm run format      # форматирование кода
npm test            # unit-тесты
npm run test:e2e    # e2e-тесты, требуется PostgreSQL
```

## Структура проекта

```text
src/
├── auth/       # JWT, стратегии Passport, RolesGuard
├── users/      # пользователи, регистрация и роли
├── scooters/   # CRUD самокатов
├── rentals/    # начало и завершение аренды
├── app.module.ts
└── main.ts     # ValidationPipe и Swagger
```
