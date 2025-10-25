# Контекст проекта

## Архитектура

**Frontend**: Next.js 15 + TypeScript + Zustand + Tailwind CSS  
**Backend**: NestJS + файловая БД (JSON) + Prisma (заглушка)  
**Интеграции**: 2ГИС API (карты, геолокация, маршруты)

## Структура компонентов

### Основные компоненты (14)
- **UI элементы**: Brand, SwapButton, SearchButton, SettingsButton
- **Формы**: AddressField, RideTypeSelector, SettingsModal
- **Настройки**: RideSettings, PassengerSettings, DeliverySettings
- **Отображение**: RideInfo, PriceBreakdown, Map2GIS, MobilePages

### Компоненты заказов (7)
- **Карточки**: OrderCard, OrderCardSkeleton
- **Фильтры**: OrderFilters, ZonesGrid
- **Управление**: AutoAssignmentToggle, CitySelect, GpsStatusBadge

## Управление состоянием

### useRideStore
- **Состояние**: маршрут, тарифы, настройки поездки
- **Используется**: 12 компонентов
- **Ключевые поля**: fromPoint, toPoint, rideType, rideSettings

### useOrdersStore  
- **Состояние**: заказы, зоны, водители, GPS
- **Используется**: 2 места (страница водителя, хук)
- **Ключевые поля**: orders, driver, gpsStatus, filters

## API структура

### Orders API
- **Маршруты**: CRUD операции, статусы, принятие заказов
- **DTO**: CreateOrderDto, UpdateOrderDto
- **Используется**: lib/api.ts, hooks/useOrders.ts

### Drivers API
- **Маршруты**: управление водителями, геолокация
- **Используется**: lib/api.ts

## Модели данных

### Типы данных
- **types/orders.ts**: Order, Driver, Zone, CityZones, OrderFilters, ViewMode, GpsStatus
- **types/ride.ts**: RideType, PassengerRideSettings, CargoRideSettings, DeliveryRideSettings, ScheduledRideSettings, RideSettings, TaxiRide
- **Backend API**: Order, Driver (через lib/api.ts)

## Интеграции

### 2ГИС
- **Файлы**: lib/dgis.ts, components/Map2GIS.tsx
- **Функции**: маршруты, геокодирование, подсказки адресов

### Backend API
- **Файлы**: lib/api.ts, components/SearchButton.tsx
- **Функции**: создание заказов, получение заказов, управление заказами
- **Endpoints**: POST /orders, GET /orders, PATCH /orders/:id/accept

## Зависимости

### Критические связи
- AddressField → useRideStore + dgis
- MobilePages → все основные компоненты
- OrderCard → types/orders + geo utils
- SearchButton → useRideStore + dgis + api (создание заказов)
- API клиент → все backend операции
- Главная страница → useRideStore (отображение статуса заказа)

### Утилиты
- **lib/pricing.ts**: расчет стоимости (5 использований)
- **lib/geo.ts**: гео-вычисления (2 использования)
- **lib/api.ts**: API клиент (2 использования)

🧠 При изменениях обновите этот документ.
