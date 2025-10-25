# RULES.md

## Архитектурные правила

### Модульная структура
- Один модуль = одна папка в `src/`
- Каждый модуль экспортирует свой Service
- @Global модули: DatabaseModule, PrismaModule
- Импорты только через относительные пути `./`

### NestJS конвенции
- **Controllers**: только HTTP логика, декораторы Swagger
- **Services**: вся бизнес-логика, инжекция DatabaseService
- **DTO**: валидация с class-validator, документация с @ApiProperty
- **Modules**: регистрация providers и exports

### API дизайн
- RESTful endpoints с глаголами в URL (`/orders/:id/accept`)
- HTTP статус коды: 200, 201, 404
- Swagger документация для всех endpoints
- Валидация входных данных через DTO

### Обработка ошибок
- `NotFoundException` для 404 ошибок
- Custom Error для бизнес-логики (статус заказа)
- Все ошибки с русскими сообщениями

### База данных
- Файловая БД: `data/orders.json`, `data/drivers.json`
- Все операции через DatabaseService
- Интерфейсы Order/Driver в database.service.ts
- Prisma схема есть, но не используется (заглушка)

### Типизация
- Строгая типизация TypeScript
- Интерфейсы для всех моделей данных
- Enum для статусов (OrderStatus, OrderType)
- JSON типы для координат и настроек

### Именование
- **Файлы**: kebab-case (`orders.controller.ts`)
- **Классы**: PascalCase (`OrdersController`)
- **Методы**: camelCase (`findAll`)
- **Константы**: UPPER_SNAKE_CASE

### Документация
- `// AI:DOC-REF` комментарии в коде
- Swagger декораторы обязательны
- JSDoc для сложной логики

### Импорты
- Внешние пакеты: `@nestjs/common`
- Внутренние модули: `./relative/path`
- Порядок: внешние → внутренние

🧠 При изменениях обновите этот документ.