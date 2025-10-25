# CONTEXT.md

## Архитектура проекта

**ZipTaxi Backend** — NestJS API с модульной архитектурой и файловой базой данных (временно).

### Структура модулей
```
src/
├── app.module.ts          # Корневой модуль (импортирует все модули)
├── main.ts               # Bootstrap с CORS, валидацией, Swagger
├── orders/               # Модуль заказов
│   ├── orders.controller.ts    # 8 REST endpoints
│   ├── orders.service.ts       # Бизнес-логика заказов
│   ├── orders.module.ts        # Экспорт OrdersService
│   └── dto/                    # CreateOrderDto, UpdateOrderDto
├── drivers/              # Модуль водителей
│   ├── drivers.controller.ts   # 4 REST endpoints
│   ├── drivers.service.ts      # Бизнес-логика водителей
│   └── drivers.module.ts       # Экспорт DriversService
├── database/             # Файловая БД
│   ├── database.service.ts     # CRUD для JSON файлов
│   └── database.module.ts      # @Global модуль
└── prisma/               # Prisma (заглушка)
    ├── prisma.service.ts       # Mock PrismaClient
    └── prisma.module.ts        # @Global модуль
```

### Зависимости между модулями
- **AppModule** → OrdersModule, DriversModule, DatabaseModule
- **OrdersModule** → DatabaseService (через OrdersService)
- **DriversModule** → DatabaseService (через DriversService)
- **DatabaseModule** → @Global (доступен везде)

### API Endpoints
**Orders** (8 endpoints):
- `POST /orders` - создать заказ
- `GET /orders` - все заказы
- `GET /orders/pending` - заказы в ожидании
- `GET /orders/:id` - заказ по ID
- `PATCH /orders/:id/accept` - принять заказ
- `PATCH /orders/:id/start` - начать заказ
- `PATCH /orders/:id/complete` - завершить заказ
- `PATCH /orders/:id/cancel` - отменить заказ

**Drivers** (4 endpoints):
- `GET /drivers` - все водители
- `GET /drivers/active` - активные водители
- `GET /drivers/:id` - водитель по ID
- `PATCH /drivers/:id/location` - обновить местоположение

**App** (2 endpoints):
- `GET /` - health check
- `GET /health` - статус сервиса

### Модели данных
**Order** (Prisma + TypeScript):
- UUID, userId, driverId?, fromAddress, fromPoint (JSON)
- toAddress, toPoint (JSON), distance, duration, price
- status (PENDING→ACCEPTED→STARTED→COMPLETED), orderType
- settings (JSON), comment?, timestamps

**Driver** (Prisma + TypeScript):
- UUID, name, phone (unique), location (JSON)
- status (OFFLINE/ONLINE/BUSY), carModel?, carColor?, carNumber?

### Технологический стек
- **Framework**: NestJS 10.x
- **Database**: Файловая (JSON) - data/orders.json, data/drivers.json
- **Prisma**: Настроен, но не используется (заглушка для будущей миграции)
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Language**: TypeScript

### DocRefs в коде
8 файлов содержат `// AI:DOC-REF` комментарии:
- `CONTEXT#api`, `CONTEXT#models`
- `DECISIONS#nestjs-backend-2024-12-19`, `DECISIONS#file-database-2024-12-19`
- `RULES#api-structure`, `RULES#database-structure`

🧠 При изменениях обновите этот документ.