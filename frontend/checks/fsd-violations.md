# Нарушения FSD правил

## 1. Entities импортируют из Shared API

**Файл**: `src/entities/ride/store/index.ts`
```typescript
import type { Order } from "@shared/api";
```
**Нарушение**: Entities не должны импортировать типы из shared/api
**Исправление**: 
- Перенести `Order` в `src/entities/order/model/index.ts`
- Обновить импорт: `import type { Order } from "../model"`

## 2. Widgets импортируют Entities напрямую

**Файл**: `src/widgets/ride-form/model/use-mobile-ride.ts`
```typescript
import { useRideStore } from "@entities/ride/store";
```
**Нарушение**: Правильно, но нужно убедиться что store экспортируется через публичный API
**Исправление**: Добавить `export { useRideStore } from "./store"` в `src/entities/ride/index.ts`

## 3. Features импортируют Shared API

**Файл**: `src/features/create-order/ui/SearchButton.tsx`
```typescript
import { api } from "@shared/api";
```
**Нарушение**: Features не должны импортировать из shared/api напрямую
**Исправление**: 
- Создать `src/entities/order/api/index.ts`
- Перенести методы создания заказов туда
- Импортировать: `import { orderApi } from "@entities/order/api"`

## 4. Отсутствуют публичные API файлы

**Проблема**: Не все слои имеют index.ts файлы для публичного API
**Исправление**: Создать index.ts в каждой директории слоя:
- `src/entities/ride/index.ts`
- `src/entities/order/index.ts`
- `src/features/address-autocomplete/index.ts`
- `src/features/create-order/index.ts`
- `src/widgets/map/index.ts`
- `src/widgets/ride-form/index.ts`
- `src/widgets/driver-orders-view/index.ts`
- `src/widgets/settings-modal/index.ts`

## 5. HTTP-запросы в Stores

**Файл**: `src/entities/order/store/index.ts`
```typescript
const ordersResponse = await fetch(`${API_BASE_URL}/orders`);
```
**Нарушение**: Stores не должны делать HTTP-запросы напрямую
**Исправление**: 
- Создать `src/entities/order/api/orders.ts`
- Перенести HTTP-логику туда
- Вызывать из store через actions

## 6. Прямые относительные импорты

**Файлы**: Множественные
```typescript
import { RideSettings } from "../model";
```
**Нарушение**: Использование относительных путей вместо алиасов
**Исправление**: Заменить на алиасы:
- `../model` → `@entities/ride/model`
- `../../shared/lib` → `@shared/lib`

## Приоритет исправлений

1. **P0**: Создать публичные API файлы
2. **P0**: Перенести Order из shared/api в entities
3. **P1**: Вынести HTTP-запросы из stores
4. **P1**: Заменить относительные импорты на алиасы
5. **P2**: Создать entities/order/api для заказов
