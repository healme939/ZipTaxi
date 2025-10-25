# ZipTaxi Backend

Backend API для приложения ZipTaxi на NestJS с файловой базой данных (JSON) и Prisma (заглушка).

## 🚀 Быстрый старт

### 1. Установка зависимостей
```bash
npm install
```

### 2. Настройка базы данных
```bash
# Создание папки для данных (если не существует)
mkdir -p data

# Генерация Prisma клиента (заглушка)
npx prisma generate

# Примечание: Фактически используется файловая БД (data/orders.json, data/drivers.json)
# Prisma настроен для будущей миграции на PostgreSQL
```

### 4. Запуск приложения
```bash
# Режим разработки
npm run start:dev

# Продакшн
npm run build
npm run start:prod
```

## 📚 API Документация

После запуска приложения Swagger документация доступна по адресу:
- http://localhost:3001/api

## 🗄️ База данных

### Текущая реализация (файловая БД)
- **Тип:** JSON файлы
- **Файлы:** `data/orders.json`, `data/drivers.json`
- **Управление:** Через `DatabaseService`
- **Статус:** Временное решение для MVP

### Prisma (заглушка)
- **Схема:** `prisma/schema.prisma`
- **Статус:** Настроен, но не используется
- **Планы:** Миграция на PostgreSQL при деплое в продакшн

## 📋 Основные endpoints

### Заказы
- `GET /orders` - Получить все заказы
- `GET /orders/pending` - Заказы в ожидании
- `POST /orders` - Создать заказ
- `PATCH /orders/:id/accept` - Принять заказ
- `PATCH /orders/:id/start` - Начать заказ
- `PATCH /orders/:id/complete` - Завершить заказ

### Водители
- `GET /drivers` - Получить всех водителей
- `GET /drivers/active` - Активные водители
- `PATCH /drivers/:id/location` - Обновить местоположение

## 🛠️ Полезные команды

```bash
# Просмотр базы данных
npx prisma studio

# Сброс базы данных
npx prisma migrate reset

# Генерация Prisma клиента
npx prisma generate
```

## 🔧 Конфигурация

Скопируйте `config.env` в `.env` и настройте переменные окружения:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/ziptaxi?schema=public"
PORT=3001
NODE_ENV=development
```

