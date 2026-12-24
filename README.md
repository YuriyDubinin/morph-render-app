# MorphRender App

Технический каркас веб-приложения MorphRender: одна страница и полностью настроенный стек.

**Стек:** TypeScript, React 19, React Router 7 (framework mode, SPA), Vite, Tailwind CSS 4, Motion, TanStack Query, Zustand, Radix UI, Lucide, Biome, Vitest.

## Требования

Node.js 22.12 или новее (версия для nvm указана в `.nvmrc`) и npm.

## Запуск

```bash
nvm use
npm ci
npm run dev
```

Приложение откроется на <http://localhost:5173>. Файл `.env` не обязателен, доступные переменные описаны в `.env.example`.

## Скрипты

| Команда              | Что делает                                        |
| -------------------- | ------------------------------------------------- |
| `npm run dev`        | Режим разработки, порт 5173                       |
| `npm run build`      | Production-сборка в `build/client`                |
| `npm run preview`    | Просмотр готовой сборки, порт 4173                |
| `npm run check`      | Все проверки подряд: lint, typecheck, test, build |
| `npm run lint`       | Проверка кода без изменений                       |
| `npm run format`     | Форматирование и безопасные автоисправления       |
| `npm run typecheck`  | Генерация типов маршрутов и проверка TypeScript   |
| `npm test`           | Однократный запуск тестов                         |
| `npm run test:watch` | Тесты в режиме наблюдения                         |

## Структура

```
app/
├─ components/     переиспользуемые UI-компоненты
├─ lib/            HTTP-клиент, настройки запросов, утилиты
├─ motion/         провайдер и параметры анимаций
├─ routes/         страницы
├─ app.css         темы, токены Tailwind, базовые стили
├─ providers.tsx   провайдеры приложения
├─ root.tsx        HTML-каркас, экран загрузки, страница ошибки
└─ routes.ts       список маршрутов
```

Тесты лежат рядом с кодом: `*.test.ts(x)`. Импорты внутри `app` пишутся через `~/`.

## Архитектурные правила

- **Состояние.** Данные с сервера хранит TanStack Query, клиентское состояние (например, корзину) хранит Zustand. Серверные данные в Zustand не копируем.
- **Запросы.** Только через `api()` из `app/lib/api.ts`. Функция `parse` обязательна: она проверяет ответ сервера и задаёт его тип.
- **Анимации.** Компоненты `m.*` из `motion/react-m`, не `motion.*`. Анимируем только `transform` и `opacity`, учитываем `prefers-reduced-motion`.
- **Переходы между страницами.** Включаются свойством `viewTransition` у `Link`.
- **Цвета.** Только токены из `app/app.css` (`bg-canvas`, `text-muted` и другие), тогда обе темы работают сами.
- **Секреты.** Переменные `VITE_*` видны в браузере, ключи и токены в них хранить нельзя.
- **Готовность к SSR.** Не обращаемся к `window`, `document` и `localStorage` во время рендера и на верхнем уровне модулей.

## Как включить SSR

1. В `react-router.config.ts` установить `ssr: true`.
2. Установить сервер той же версии, что и React Router: `npm i @react-router/serve@7.18.8`.
3. Добавить скрипт `"start": "react-router-serve ./build/server/index.js"`.
4. В `app/routes/not-found.tsx` переименовать `clientLoader` в `loader`, чтобы сервер отвечал статусом 404.
5. Выполнить `npm run build` и `npm start`.

После этого для размещения понадобится Node.js-сервер, а не статический хостинг.
