# Performance & Geo Analysis

## Текущие проблемы производительности

### 1. Тяжелые вычисления в UI потоке

**Файл**: `src/shared/lib/geo.ts`
```typescript
export function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  // Сложные тригонометрические вычисления
  const R = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  // ... вычисления
}
```

**Файл**: `src/entities/order/store/index.ts`
```typescript
// Вычисление расстояний для каждого заказа в UI потоке
getDistanceToOrder: (orderId) => {
  const order = get().orders.find(o => o.id === orderId);
  if (!order) return null;
  
  const distance = haversineDistance(driver.lat, driver.lng, order.fromPoint.lat, order.fromPoint.lng);
  // ...
}
```

**Проблема**: Блокирует UI при большом количестве заказов

### 2. Отсутствие debounce/throttle

**Файл**: `src/features/address-autocomplete/model/use-address-field.ts`
```typescript
// Debounce только 300ms - может быть недостаточно
const id = setTimeout(async () => {
  // API запрос
}, 300);
```

**Файл**: `src/widgets/map/model/use-map.ts`
```typescript
// Нет debounce для геокодирования при движении карты
const handleMapMoveEnd = () => {
  // Сразу вызывается геокодирование
};
```

### 3. Отсутствие отмены запросов

**Файл**: `src/shared/lib/dgis.ts`
```typescript
export async function suggest(params: SuggestParams): Promise<AddressItem[]> {
  const res = await fetch(url.toString()); // Нет AbortController
  // ...
}
```

**Проблема**: Запросы не отменяются при изменении параметров

## Предложения по оптимизации

### 1. Web Worker для гео-вычислений

```typescript
// src/shared/workers/geo.worker.ts
self.onmessage = function(e) {
  const { type, data } = e.data;
  
  switch (type) {
    case 'HAVERSINE_DISTANCE':
      const distance = calculateHaversineDistance(data);
      self.postMessage({ type: 'HAVERSINE_RESULT', data: distance });
      break;
      
    case 'POINT_IN_POLYGON':
      const isInside = pointInPolygon(data.point, data.polygon);
      self.postMessage({ type: 'POLYGON_RESULT', data: isInside });
      break;
      
    case 'BATCH_DISTANCES':
      const distances = data.points.map(point => 
        calculateHaversineDistance(data.center, point)
      );
      self.postMessage({ type: 'BATCH_RESULT', data: distances });
      break;
  }
};

function calculateHaversineDistance(point1, point2) {
  // Вычисления в worker потоке
}
```

```typescript
// src/shared/lib/geo-worker.ts
class GeoWorkerService {
  private worker: Worker;
  
  constructor() {
    this.worker = new Worker('/workers/geo.worker.js');
  }
  
  async calculateDistance(point1: Point, point2: Point): Promise<number> {
    return new Promise((resolve) => {
      const handler = (e) => {
        if (e.data.type === 'HAVERSINE_RESULT') {
          this.worker.removeEventListener('message', handler);
          resolve(e.data.data);
        }
      };
      
      this.worker.addEventListener('message', handler);
      this.worker.postMessage({
        type: 'HAVERSINE_DISTANCE',
        data: { point1, point2 }
      });
    });
  }
  
  async batchCalculateDistances(center: Point, points: Point[]): Promise<number[]> {
    return new Promise((resolve) => {
      const handler = (e) => {
        if (e.data.type === 'BATCH_RESULT') {
          this.worker.removeEventListener('message', handler);
          resolve(e.data.data);
        }
      };
      
      this.worker.addEventListener('message', handler);
      this.worker.postMessage({
        type: 'BATCH_DISTANCES',
        data: { center, points }
      });
    });
  }
}
```

### 2. Улучшенный debounce/throttle

```typescript
// src/shared/lib/debounce.ts
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number,
  options: { leading?: boolean; trailing?: boolean } = {}
): T {
  let timeoutId: NodeJS.Timeout;
  let lastCallTime = 0;
  
  return ((...args: Parameters<T>) => {
    const now = Date.now();
    
    if (options.leading && now - lastCallTime > delay) {
      lastCallTime = now;
      return func(...args);
    }
    
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      lastCallTime = Date.now();
      func(...args);
    }, delay);
  }) as T;
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): T {
  let lastCallTime = 0;
  
  return ((...args: Parameters<T>) => {
    const now = Date.now();
    
    if (now - lastCallTime >= delay) {
      lastCallTime = now;
      return func(...args);
    }
  }) as T;
}
```

### 3. AbortController для отмены запросов

```typescript
// src/shared/api/client.ts
export class ApiClient {
  private abortControllers = new Map<string, AbortController>();
  
  async suggest(params: SuggestParams, signal?: AbortSignal): Promise<AddressItem[]> {
    const controller = new AbortController();
    const requestId = `suggest-${JSON.stringify(params)}`;
    
    // Отменяем предыдущий запрос с теми же параметрами
    const existingController = this.abortControllers.get(requestId);
    if (existingController) {
      existingController.abort();
    }
    
    this.abortControllers.set(requestId, controller);
    
    try {
      const response = await fetch(url.toString(), {
        signal: signal || controller.signal
      });
      
      return await response.json();
    } finally {
      this.abortControllers.delete(requestId);
    }
  }
}
```

### 4. Кэширование гео-данных

```typescript
// src/shared/lib/geo-cache.ts
class GeoCache {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private ttl = 5 * 60 * 1000; // 5 минут
  
  get(key: string): any | null {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }
  
  set(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }
  
  generateKey(params: any): string {
    return JSON.stringify(params);
  }
}

export const geoCache = new GeoCache();
```

## Конкретные файлы для оптимизации

### 1. `src/entities/order/store/index.ts`
- **Проблема**: Синхронные вычисления расстояний
- **Решение**: Использовать GeoWorkerService для batch вычислений
- **Ожидаемый эффект**: UI не блокируется при большом количестве заказов

### 2. `src/features/address-autocomplete/model/use-address-field.ts`
- **Проблема**: Короткий debounce (300ms)
- **Решение**: Увеличить до 500ms, добавить leading edge
- **Ожидаемый эффект**: Меньше API запросов

### 3. `src/widgets/map/model/use-map.ts`
- **Проблема**: Нет debounce для геокодирования
- **Решение**: Добавить throttle 1 секунда
- **Ожидаемый эффект**: Меньше нагрузки на геокодирование

### 4. `src/shared/lib/dgis.ts`
- **Проблема**: Нет отмены запросов
- **Решение**: Добавить AbortController
- **Ожидаемый эффект**: Отмена устаревших запросов

## План внедрения

### Фаза 1: Web Workers (1-2 дня)
1. Создать geo.worker.ts
2. Создать GeoWorkerService
3. Мигрировать haversineDistance в worker

### Фаза 2: Debounce/Throttle (1 день)
1. Создать утилиты debounce/throttle
2. Обновить address-autocomplete
3. Обновить map геокодирование

### Фаза 3: AbortController (1 день)
1. Добавить AbortController в API client
2. Обновить все fetch запросы
3. Добавить cleanup в useEffect

### Фаза 4: Кэширование (1 день)
1. Создать GeoCache
2. Добавить кэширование для 2GIS API
3. Добавить инвалидацию кэша

## Ожидаемые улучшения
- **Производительность**: UI не блокируется при гео-вычислениях
- **UX**: Меньше лишних API запросов
- **Надежность**: Отмена устаревших запросов
- **Эффективность**: Кэширование повторных запросов
