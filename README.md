# AdAnalysis

Фронтенд платформы «Прогноз Маркет» (Vue 3, Vite).

Запросы к API выполняются по относительным путям `/api/...`. Базовый хост бэкенда в коде не задаётся: его определяет прокси Vite при локальной разработке и Nginx в Docker-образе.

## Требования

- Node.js `20.19+` или `22.12+`
- Запущенные сервисы бэкенда (см. прокси ниже)

## Локальный запуск

```bash
npm install
npm run dev
```

Приложение доступно по адресу `http://localhost:5173` (порт Vite по умолчанию).

```bash
npm run build    # сборка в каталог dist/
npm run preview  # просмотр собранного приложения
```

## Проксирование API

### Разработка (`vite.config.js`)

| Префикс | Назначение |
|---|---|
| `/api/auth` | `http://localhost:8084` |
| `/api/marketing` | `http://localhost:8082` |
| `/api/results` | `http://localhost:8083` |

### Production (`nginx.conf`)

| Префикс | Сервис |
|---|---|
| `/api/auth/` | `auth-service:8080` |
| `/api/marketing/` | `input-service:8080` |
| `/api/results/` | `output-service:8080` |

Сервисы `auth-service`, `input-service` и `output-service` должны быть доступны в одной Docker-сети с фронтендом. При изменении имён или адресов необходимо обновить `nginx.conf` и пересобрать образ.

Файл `.env` для настройки хостов в текущей схеме развёртывания не используется.

## Маршруты

| Путь | Доступ | Описание |
|---|---|---|
| `/` | все | стартовая страница |
| `/login` | гости | вход |
| `/register` | гости | регистрация |
| `/parameters` | авторизованные | ввод данных |
| `/analysis` | авторизованные | анализ и прогноз |

После успешного входа или регистрации сервер возвращает `token`. Токен сохраняется в `localStorage` и передаётся в заголовке `Authorization: Bearer <token>`. При ответе `401` токен удаляется, выполняется переход на `/login`.

Роутер использует history mode. Для корректной работы обновления страницы сервер должен отдавать `index.html` для клиентских маршрутов.

## API

Аутентификация:

- `POST /api/auth/login` — `{ username, password }`
- `POST /api/auth/register` — `{ username, password, email }`

Данные:

- `GET /api/marketing/platforms`
- `GET /api/marketing/all/data`
- `POST /api/marketing/data`
- `DELETE /api/marketing/all/data/{id}`

Асинхронные операции (`analyze`, `predict`) возвращают `requestId`. Результат запрашивается через `GET /api/results/{requestId}` до статуса `COMPLETED`, `ERROR` или `FAILED`.

- анализ: интервал 2 с, до 60 попыток
- прогноз: интервал 1 с, до 90 попыток

Клиент API: `src/api/http.js`.

## Docker

```bash
docker build -t front .
docker run --rm -p 8080:80 --network <сеть-с-бэкендами> front
```

Контейнер слушает порт `80`. Без общей сети с бэкендами проксирование `/api` работать не будет.

## CI/CD

Workflow: `.github/workflows/ci.yml` (ветки `main`, `develop`, `feature/**`).

1. Установка зависимостей и `npm run build` (Node 22)
2. Сборка Docker-образа
3. Smoke-тест контейнера на порту `8080`
4. При push в `main` — деплой на Render через секрет `RENDER_DEPLOY_HOOK`

## Структура

```
src/views          — страницы
src/components     — компоненты
src/api/http.js    — HTTP-клиент и опрос результатов
src/stores/auth.js — хранение токена
src/router         — маршрутизация
vite.config.js     — конфигурация Vite (прокси для dev)
nginx.conf         — раздача статики и прокси в production
Dockerfile         — сборка образа
```
