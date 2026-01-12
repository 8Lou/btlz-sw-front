https://wiki.btlz-api.ru/ru/dev/web/new-page


## 🐳 Docker Development Setup

Для удобства разработки проект настроен для работы в Docker-окружении.

### Файлы конфигурации

- `Dockerfile` - конфигурация Docker образа (пока используется только для разработки)
- `docker-compose.dev.yml` - настройки Docker Compose для локальной разработки
- `.dockerignore` - исключение ненужных файлов из Docker контекста

### Быстрый старт

```bash
# Сборка и запуск контейнера
docker-compose -f docker-compose.dev.yml up --build

# Запуск в фоновом режиме
docker-compose -f docker-compose.dev.yml up -d

# Остановка контейнеров
docker-compose -f docker-compose.dev.yml down
```