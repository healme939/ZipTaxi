# Validation & Configuration Analysis

## Текущее состояние

### Environment Variables
1. **2GIS API Key** (`src/widgets/map/api/map-helpers.ts`)
   ```typescript
   const API_KEY = process.env.NEXT_PUBLIC_MAPGL_KEY;
   ```

2. **Backend URL** (`src/shared/api/index.ts`)
   ```typescript
   const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
   ```

3. **Отсутствует валидация**: Нет проверки обязательных переменных

### Валидация данных
1. **API ответы**: Нет схемы валидации
2. **Формы**: Нет валидации пользовательского ввода
3. **Конфигурация**: Нет типизации env переменных

## Предложения по улучшению

### 1. Zod схемы для Environment
```typescript
// src/shared/config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_MAPGL_KEY: z.string().min(1, '2GIS API key is required'),
  NEXT_PUBLIC_API_URL: z.string().url('Invalid API URL').default('http://localhost:3001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export const env = envSchema.parse(process.env);
export type Env = z.infer<typeof envSchema>;
```

### 2. API Response Validation
```typescript
// src/shared/api/schemas.ts
import { z } from 'zod';

export const OrderSchema = z.object({
  id: z.string(),
  userId: z.string(),
  driverId: z.string().nullable(),
  fromAddress: z.string(),
  fromPoint: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  toAddress: z.string(),
  toPoint: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  distance: z.number(),
  duration: z.number(),
  price: z.number(),
  status: z.enum(['PENDING', 'ACCEPTED', 'STARTED', 'COMPLETED', 'CANCELLED']),
  orderType: z.enum(['PASSENGER', 'CARGO', 'DELIVERY', 'SCHEDULED']),
  settings: z.any(), // TODO: создать схему для RideSettings
  comment: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
  acceptedAt: z.string().nullable(),
  startedAt: z.string().nullable(),
  completedAt: z.string().nullable(),
});

export type Order = z.infer<typeof OrderSchema>;
```

### 3. Form Validation
```typescript
// src/features/address-autocomplete/schemas.ts
import { z } from 'zod';

export const AddressFormSchema = z.object({
  fromAddress: z.string().min(1, 'Адрес отправления обязателен'),
  toAddress: z.string().min(1, 'Адрес назначения обязателен'),
  rideType: z.enum(['passenger', 'cargo', 'delivery', 'scheduled']),
  tariff: z.enum(['economy', 'comfort', 'business']),
});

export type AddressFormData = z.infer<typeof AddressFormSchema>;
```

### 4. Configuration Module
```typescript
// src/shared/config/index.ts
import { env } from './env';

export const config = {
  api: {
    baseUrl: env.NEXT_PUBLIC_API_URL,
    timeout: 30000,
    retries: 3,
  },
  map: {
    apiKey: env.NEXT_PUBLIC_MAPGL_KEY,
    defaultCenter: [37.6176, 55.7558] as [number, number],
    defaultZoom: 12,
  },
  app: {
    isDevelopment: env.NODE_ENV === 'development',
    isProduction: env.NODE_ENV === 'production',
  },
} as const;
```

## Точки подключения

### 1. API Client с валидацией
```typescript
// src/shared/api/client.ts
import { OrderSchema } from './schemas';

export class ApiClient {
  async getOrders(): Promise<Order[]> {
    const response = await fetch('/api/orders');
    const data = await response.json();
    
    // Валидация ответа
    return z.array(OrderSchema).parse(data);
  }
}
```

### 2. Form Hooks с валидацией
```typescript
// src/features/address-autocomplete/hooks/use-address-form.ts
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AddressFormSchema } from '../schemas';

export const useAddressForm = () => {
  return useForm<AddressFormData>({
    resolver: zodResolver(AddressFormSchema),
    defaultValues: {
      fromAddress: '',
      toAddress: '',
      rideType: 'passenger',
      tariff: 'economy',
    },
  });
};
```

### 3. Environment проверка при старте
```typescript
// src/app/layout.tsx
import { env } from '@shared/config/env';

// Проверка env переменных при старте приложения
if (!env.NEXT_PUBLIC_MAPGL_KEY) {
  console.error('NEXT_PUBLIC_MAPGL_KEY is required');
}
```

## План внедрения

### Фаза 1: Базовая валидация
1. Установить zod и @hookform/resolvers/zod
2. Создать env.ts с базовыми переменными
3. Добавить валидацию в API client

### Фаза 2: Формы
1. Создать схемы для всех форм
2. Интегрировать с react-hook-form
3. Добавить валидацию в реальном времени

### Фаза 3: Расширенная валидация
1. Создать схемы для всех API ответов
2. Добавить валидацию в stores
3. Создать error boundaries для ошибок валидации

## Ожидаемые улучшения
- Типобезопасность на уровне runtime
- Лучший UX с валидацией форм
- Раннее обнаружение ошибок конфигурации
- Автодополнение для env переменных
