## Как запустить локально:
1) yarn
2) yarn dev

## Библиотека иконок
https://lucide.dev/icons/

## Пример структуры проекта по FSD:
```
src/
├── app/                     # App Router
│   ├── layout.tsx           # Общий layout (header/sidebar)
│   ├── page.tsx             # Главная (например редирект на /dashboard)
│   └── dashboard/           # Панель управления и тд
│       └── page.tsx
├── components/              # Переиспользуемые компоненты
│   └── Sidebar.tsx
│   └── Header.tsx
├── features/                # Фичи по FSD
│   └── auth/                # Модуль авторизации
│       ├── hooks/
│       ├── ui/
│       ├── lib/
│       └── model/
│   └── clients/             # Пример модуля клиентов
├── shared/                  # Общие утилиты, конфиги и стили
│   ├── ui/
│   ├── lib/
│   ├── types/
│   └── config/
├── api/                 
│   └── api.ts               # API для работы с сервером
public/
styles/
