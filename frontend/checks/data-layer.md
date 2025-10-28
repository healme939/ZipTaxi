# Data Layer Analysis

## Текущее состояние

### HTTP-запросы
1. **2GIS API** (`src/shared/lib/dgis.ts`)
   - Geocoder API: `/3.0/items/geocode`
   - Routing API: `/3.0/items/route`
   - Suggest API: `/3.0/items/suggest`
   - Без кэширования, без retry

2. **Backend API** (`src/shared/api/index.ts`)
   - Orders CRUD: `/orders`
   - Health check: `/health`
   - Без кэширования, без retry

3. **Stores с HTTP** (`src/entities/order/store/index.ts`)
   - Прямые fetch-запросы в Zustand store
   - Нарушение принципов FSD

### Побочные эффекты
1. **Геолокация** (`src/widgets/map/api/map-helpers.ts`)
   - `navigator.geolocation.getCurrentPosition`
   - Таймауты и обработка ошибок

2. **Таймеры** (`src/features/address-autocomplete/model/use-address-field.ts`)
   - Debounce для автодополнения (300ms)
   - setTimeout для задержек

3. **Подписки** (`src/widgets/map/model/use-map.ts`)
   - События карты: move, moveend
   - Очистка при размонтировании

### DTO → Domain маппинг
- **Отсутствует**: Нет явного маппинга между API ответами и доменными моделями
- **Проблема**: Прямое использование API типов в UI

## Предложения по миграции

### 1. TanStack Query
```typescript
// src/shared/api/queries.ts
export const useOrdersQuery = () => {
  return useQuery({
    queryKey: ['orders'],
    queryFn: () => api.getOrders(),
    staleTime: 30000,
    retry: 3
  });
};
```

### 2. Вынос эффектов
```typescript
// src/shared/lib/effects.ts
export class GeolocationService {
  static async getCurrentPosition(): Promise<GeolocationResult> {
    // Логика геолокации
  }
}

// src/shared/lib/timers.ts
export class DebounceService {
  static debounce<T>(fn: T, delay: number): T {
    // Debounce логика
  }
}
```

### 3. DTO мапперы
```typescript
// src/entities/order/mappers.ts
export const mapOrderFromApi = (apiOrder: ApiOrder): Order => ({
  id: apiOrder.id,
  userId: apiOrder.userId,
  // ... маппинг полей
});

export const mapOrderToApi = (order: Order): ApiOrder => ({
  id: order.id,
  userId: order.userId,
  // ... обратный маппинг
});
```

### 4. Сервисы вместо прямых HTTP в stores
```typescript
// src/entities/order/services/orders.service.ts
export class OrdersService {
  static async fetchOrders(): Promise<Order[]> {
    const response = await api.getOrders();
    return response.data.map(mapOrderFromApi);
  }
  
  static async createOrder(order: CreateOrderRequest): Promise<Order> {
    const response = await api.createOrder(mapOrderToApi(order));
    return mapOrderFromApi(response.data);
  }
}
```

## План миграции

### Фаза 1: Подготовка
1. Установить TanStack Query
2. Создать базовые сервисы
3. Создать мапперы DTO

### Фаза 2: Миграция stores
1. Убрать HTTP из `entities/order/store`
2. Заменить на TanStack Query hooks
3. Обновить компоненты

### Фаза 3: Оптимизация
1. Добавить кэширование для 2GIS API
2. Реализовать retry логику
3. Добавить инвалидацию кэша

## Ожидаемые улучшения
- Лучшая производительность (кэширование)
- Надежность (retry, error handling)
- Тестируемость (изолированные сервисы)
- Соответствие FSD принципам
