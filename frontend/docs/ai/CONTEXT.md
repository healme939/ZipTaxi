# Контекст проекта

## Архитектура

**Frontend**: Next.js 15 + TypeScript + Zustand + Tailwind CSS  
**Backend**: NestJS + файловая БД (JSON) + Prisma (заглушка)  
**Интеграции**: 2ГИС API (карты, геолокация, маршруты)

## Структура компонентов

### Основные компоненты (15)
- **UI элементы**: Brand, SwapButton, SearchButton, CancelButton, SettingsButton
- **Формы**: AddressField, RideTypeSelector, SettingsModal
- **Настройки**: RideSettings, PassengerSettings, DeliverySettings
- **Отображение**: RideInfo, PriceBreakdown, Map2GIS, MobilePages

### Компоненты заказов (7)
- **Карточки**: OrderCard, OrderCardSkeleton
- **Фильтры**: OrderFilters, ZonesGrid
- **Управление**: AutoAssignmentToggle, CitySelect, GpsStatusBadge

## Управление состоянием

### useRideStore
- **Состояние**: маршрут, тарифы, настройки поездки, статус заказа
- **Используется**: 13 компонентов
- **Ключевые поля**: fromPoint, toPoint, rideType, rideSettings, currentOrder, isSearchingDriver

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
- **Функции**: маршруты, геокодирование, подсказки адресов, reverseGeocode()
- **Map2GIS особенности**:
  - Красный центральный маркер (HTML элемент, всегда в центре)
  - Обратное геокодирование при движении карты (debounce 500ms)
  - Автолокация пользователя с кругом погрешности
  - Автоматический расчет зума для видимости круга (10м - 200км+)
  - Обновление адреса в поле "Откуда" при движении карты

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
- CancelButton → useRideStore + api (отмена заказов)
- API клиент → все backend операции
- Главная страница → useRideStore (отображение статуса заказа)

### Утилиты
- **lib/pricing.ts**: расчет стоимости (5 использований)
- **lib/geo.ts**: гео-вычисления (2 использования)
- **lib/api.ts**: API клиент (2 использования)

🧠 При изменениях обновите этот документ.
