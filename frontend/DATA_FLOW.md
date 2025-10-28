# 🔄 Карта состояний и потоков данных ZipTaxi

## 🎯 Назначение документа
Этот файл описывает **все состояния приложения** и **потоки данных** между компонентами, чтобы понимать:
- Какие данные где хранятся
- Как данные передаются между компонентами
- Какие действия изменяют состояние
- Как синхронизируются разные части приложения

---

## 🗃️ **Состояния приложения**

### **1. Состояние поездки** (`useRideStore`)

#### **Данные маршрута**
```typescript
{
  fromPoint: { lat: number, lng: number } | undefined
  toPoint: { lat: number, lng: number } | undefined
  fromLabel: string  // "ул. Ленина, 15"
  toLabel: string    // "пр. Мира, 8"
}
```

#### **Расчет поездки**
```typescript
{
  distance: number | undefined    // в метрах
  duration: number | undefined    // в секундах
  price: number | undefined       // в рублях
  loading: boolean                // идет расчет
}
```

#### **Настройки поездки**
```typescript
{
  rideType: "passenger" | "cargo" | "delivery" | "scheduled"
  rideSettings: {
    type: RideType
    passenger?: {
      comfort: "economy" | "comfort" | "business"
      hasLuggage: boolean
      luggageSize: "small" | "medium" | "large"
      needChildSeat: boolean
      needWheelchairAccess: boolean
    }
    cargo?: {
      cargoType: "furniture" | "appliances" | "boxes" | "other"
      cargoWeight: number
      needLoadingHelp: boolean
      needUnloadingHelp: boolean
      isFragile: boolean
    }
    delivery?: {
      deliveryType: "buy_and_deliver" | "pickup_and_deliver"
      deliveryInstructions?: string
    }
  }
}
```

#### **UI состояние**
```typescript
{
  currentOrder: Order | null
  orderError: string | null
  isSearchingDriver: boolean
  showRideInfo: boolean
  isSelectingOnMap: boolean
  selectingFor: "from" | "to" | null
}
```

### **2. Состояние заказов** (`useOrdersStore`)

#### **Данные**
```typescript
{
  orders: Order[]           // Список всех заказов
  driver: Driver | null     // Текущий водитель
  zones: CityZones | null   // Зоны обслуживания
}
```

#### **UI состояние**
```typescript
{
  loading: boolean
  error: string | null
  gpsStatus: "loading" | "ok" | "denied" | "unavailable"
  viewMode: "all" | "zones"
  selectedZoneId: string | null
  filters: {
    fareClass?: "economy" | "comfort" | "business"
    payment?: "cash" | "card"
    search?: string
  }
}
```

---

## 🔄 **Потоки данных**

### **1. Создание заказа**

```mermaid
graph TD
    A[User Input] --> B[AddressField]
    B --> C[useAddressField]
    C --> D[2GIS Suggest API]
    D --> E[AddressField UI]
    E --> F[User Selects Address]
    F --> G[useRideStore.setFrom/setTo]
    G --> H[Map Updates Markers]
    H --> I[Price Calculation]
    I --> J[SearchButton]
    J --> K[createOrder Action]
    K --> L[API POST /orders]
    L --> M[useOrdersStore.addOrder]
```

**Детальный поток:**
1. **Пользователь вводит адрес** → `AddressField`
2. **Debounce 300ms** → `useAddressField`
3. **Запрос к 2GIS** → `suggest.ts`
4. **Отображение подсказок** → `AddressField UI`
5. **Выбор адреса** → `choose()` функция
6. **Обновление store** → `useRideStore.setFrom/setTo`
7. **Обновление карты** → `Map2GIS` получает новые точки
8. **Расчет стоимости** → `getRoute()` + `calcPrice()`
9. **Кнопка поиска** → `SearchButton`
10. **Создание заказа** → `createOrder()` action
11. **API запрос** → `POST /api/orders`
12. **Обновление списка** → `useOrdersStore.addOrder`

### **2. Расчет стоимости поездки**

```mermaid
graph TD
    A[Points A & B Set] --> B[useRideStore]
    B --> C[getRoute API Call]
    C --> D[2GIS Routing API]
    D --> E[Distance & Duration]
    E --> F[calcPrice Function]
    F --> G[Tariff + Surge]
    G --> H[useRideStore.setCalc]
    H --> I[UI Updates Price]
```

**Детальный поток:**
1. **Установлены точки A и B** → `useRideStore.fromPoint/toPoint`
2. **Триггер расчета** → `useEffect` в компоненте
3. **Запрос маршрута** → `getRoute()` в `dgis.ts`
4. **2GIS API ответ** → `{ distance, duration }`
5. **Расчет цены** → `calcPrice()` с тарифом и коэффициентом
6. **Обновление store** → `useRideStore.setCalc()`
7. **Обновление UI** → Компоненты получают новую цену

### **3. Геолокация пользователя**

```mermaid
graph TD
    A[App Loads] --> B[useMap Hook]
    B --> C[navigator.geolocation]
    C --> D[getCurrentPosition]
    D --> E[Success Callback]
    E --> F[useRideStore.setFrom]
    F --> G[AddressField Updates]
    G --> H[Map Centers on User]
```

**Детальный поток:**
1. **Загрузка приложения** → `useMap` хук инициализируется
2. **Запрос геолокации** → `navigator.geolocation.getCurrentPosition`
3. **Успешный ответ** → `{ latitude, longitude }`
4. **Обновление store** → `useRideStore.setFrom()` с координатами
5. **Обратное геокодирование** → `reverseGeocode()` для получения адреса
6. **Обновление поля** → `AddressField` получает адрес
7. **Центрирование карты** → `Map2GIS` центрируется на пользователе

### **4. Автокомплит адресов**

```mermaid
graph TD
    A[User Types] --> B[AddressField]
    B --> C[useAddressField]
    C --> D[Debounce 300ms]
    D --> E[fetchSuggestions]
    E --> F[2GIS Suggest API]
    F --> G[Suggestions List]
    G --> H[AddressField UI]
    H --> I[User Selects]
    I --> J[choose Function]
    J --> K[useRideStore Update]
```

**Детальный поток:**
1. **Пользователь печатает** → `AddressField` получает ввод
2. **Debounce** → `useEffect` с таймаутом 300ms
3. **Запрос подсказок** → `fetchSuggestions()` в `suggest.ts`
4. **2GIS API** → `suggest()` с параметрами поиска
5. **Получение списка** → Массив `AddressItem[]`
6. **Отображение** → `AddressField` показывает подсказки
7. **Выбор пользователя** → `choose()` функция
8. **Обновление store** → `useRideStore.setFrom/setTo`
9. **Синхронизация** → Карта и другие компоненты обновляются

### **5. Выбор адреса на карте**

```mermaid
graph TD
    A[User Clicks Map] --> B[Map2GIS]
    B --> C[handleMapClick]
    C --> D[reverseGeocode]
    D --> E[2GIS Geocoder API]
    E --> F[Address String]
    F --> G[useRideStore Update]
    G --> H[AddressField Updates]
    H --> I[Price Recalculation]
```

**Детальный поток:**
1. **Клик на карте** → `Map2GIS` получает координаты клика
2. **Обработка клика** → `handleMapClick()` в `useMap`
3. **Обратное геокодирование** → `reverseGeocode()` с координатами
4. **2GIS API** → Получение адреса по координатам
5. **Получение адреса** → Строка адреса
6. **Обновление store** → `useRideStore.setFrom/setTo`
7. **Обновление поля** → `AddressField` получает новый адрес
8. **Пересчет цены** → Автоматический расчет стоимости

---

## 🔗 **Синхронизация между компонентами**

### **AddressField ↔ Map2GIS**
- **AddressField → Map**: При выборе адреса обновляется `useRideStore.fromPoint/toPoint`
- **Map → AddressField**: При клике на карте обновляется `useRideStore.fromLabel/toLabel`
- **Синхронизация**: Оба компонента подписаны на одни и те же значения из store

### **Price Calculation ↔ UI**
- **Расчет**: `getRoute()` + `calcPrice()` обновляют `useRideStore.price`
- **Отображение**: Все компоненты получают цену из store
- **Обновление**: При изменении точек или тарифа цена пересчитывается

### **Order Creation ↔ Orders List**
- **Создание**: `createOrder()` добавляет заказ в `useOrdersStore.orders`
- **Отображение**: Компоненты списка заказов получают обновленный список
- **Фильтрация**: `getFilteredOrders()` применяет фильтры к списку

---

## ⚡ **Асинхронные операции**

### **1. API запросы**
```typescript
// Все API запросы идут через shared/api/client.ts
const apiClient = new ApiClient();

// С отменой предыдущих запросов
const response = await apiClient.post('/orders', orderData);
```

### **2. Геолокация**
```typescript
// Асинхронная геолокация с таймаутом
navigator.geolocation.getCurrentPosition(
  (position) => { /* success */ },
  (error) => { /* error */ },
  { enableHighAccuracy: true, timeout: 10000 }
);
```

### **3. Web Workers**
```typescript
// Тяжелые вычисления в фоне
const worker = new Worker('/workers/geo.worker.js');
worker.postMessage({ type: 'HAVERSINE_DISTANCE', data: points });
```

---

## 🎯 **Ключевые точки синхронизации**

### **1. Единый источник истины**
- **Точки маршрута**: `useRideStore.fromPoint/toPoint`
- **Адреса**: `useRideStore.fromLabel/toLabel`
- **Цена**: `useRideStore.price`
- **Заказы**: `useOrdersStore.orders`

### **2. Автоматические обновления**
- **При изменении точек** → Пересчет цены
- **При выборе адреса** → Обновление карты
- **При клике на карте** → Обновление полей
- **При создании заказа** → Обновление списка

### **3. Debounce и оптимизация**
- **Автокомплит**: 300ms debounce для запросов
- **API запросы**: Отмена предыдущих запросов
- **Гео-вычисления**: Web Workers для тяжелых операций

---

## 🚨 **Обработка ошибок**

### **1. API ошибки**
```typescript
// В shared/api/client.ts
try {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
} catch (error) {
  return { error: error.message };
}
```

### **2. Геолокация ошибки**
```typescript
// В useMap
navigator.geolocation.getCurrentPosition(
  (position) => { /* success */ },
  (error) => {
    if (error.code === 1) setGpsStatus("denied");
    else setGpsStatus("unavailable");
  }
);
```

### **3. Store ошибки**
```typescript
// В каждом store
setError(error instanceof Error ? error.message : "Unknown error");
```

---

## 🔧 **Отладка состояний**

### **1. React DevTools**
- Установить расширение React DevTools
- Проверить состояние `useRideStore` и `useOrdersStore`
- Отследить изменения при действиях пользователя

### **2. Console логи**
```typescript
// В ключевых точках
console.log('🔍 AddressField: обновляем q с', q, 'на', currentLabel);
console.log('💰 Расчет цены:', { distance, duration, price });
console.log('📍 Геолокация:', { lat, lng });
```

### **3. Zustand DevTools**
```typescript
// В store
export const useRideStore = create<State>()(
  devtools((set, get) => ({ /* ... */ }), { name: 'ride-store' })
);
```

---

*Этот документ должен обновляться при изменении потоков данных или добавлении новых состояний.*
