# 🏗️ ZipTaxi - Полное руководство по архитектуре

## 📋 Оглавление
1. [Обзор архитектуры](#обзор-архитектуры)
2. [FSD структура](#fsd-структура)
3. [Карта компонентов](#карта-компонентов)
4. [Потоки данных](#потоки-данных)
5. [API интеграции](#api-интеграции)
6. [Состояние приложения](#состояние-приложения)
7. [Ключевые функции](#ключевые-функции)
8. [Где что изменять](#где-что-изменять)

---

## 🎯 Обзор архитектуры

**ZipTaxi** - это такси-приложение с картой, построенное на **Feature-Sliced Design (FSD)** архитектуре.

### Основные возможности:
- 🗺️ **Интерактивная карта** (2GIS API)
- 🔍 **Автокомплит адресов** с подсказками
- 💰 **Расчет стоимости** поездки
- 📱 **Мобильная адаптация** с touch-событиями
- 🚗 **Множественные типы заказов** (пассажиры, грузы, доставка)

### Технологический стек:
- **Frontend**: Next.js 15, React 18, TypeScript
- **Стили**: Tailwind CSS
- **Состояние**: Zustand
- **Карта**: 2GIS MapGL API
- **Тестирование**: Vitest
- **Качество кода**: ESLint, Prettier, Husky

---

## 🏛️ FSD структура

```
src/
├── app/           # Точка входа, роутинг, глобальные стили
├── pages/         # Страницы приложения
├── widgets/       # Крупные UI блоки (карта, форма заказа)
├── features/      # Бизнес-функции (автокомплит, создание заказа)
├── entities/      # Бизнес-сущности (заказы, поездки, водители)
└── shared/        # Переиспользуемые модули (UI, API, утилиты)
```

### Правила импортов:
- ✅ `shared` → `entities` → `features` → `widgets` → `pages` → `app`
- ❌ Обратные импорты запрещены
- ❌ Глубокие импорты (`features/address-autocomplete/lib/...`) запрещены

---

## 🗺️ Карта компонентов

### 📱 **App Layer** (`src/app/`)
- `layout.tsx` - Корневой layout с провайдерами
- `page.tsx` - Главная страница приложения
- `globals.css` - Глобальные стили
- `api/orders/route.ts` - Mock API для заказов

### 📄 **Pages Layer** (`src/pages/`)
- `home/` - Главная страница с формой заказа
- `driver/orders/` - Страница водителя с заказами

### 🧩 **Widgets Layer** (`src/widgets/`)

#### `map/` - Карта и геолокация
- **`ui/Map2GIS.tsx`** - Основной компонент карты
  - Отображает 2GIS карту
  - Обрабатывает клики для выбора адресов
  - Показывает маркеры точек A/B
- **`model/use-map.ts`** - Логика карты
  - Геолокация пользователя
  - Обработка кликов на карте
  - Синхронизация с формой заказа
- **`api/map-helpers.ts`** - Утилиты для работы с картой

#### `ride-form/` - Форма заказа (рефакторен)
- **`ui/MobilePages.tsx`** - Мобильная форма заказа
  - Переключение между полями "Откуда/Куда"
  - Кнопки действий (поиск, отмена)
- **`model/use-mobile-ride.ts`** - Координатор формы (упрощен)
  - Объединяет специализированные хуки
  - Предоставляет единый API
- **`model/use-page-navigation.ts`** - Навигация страниц (новый)
  - Переходы между страницами
  - Автоматическое закрытие
- **`model/use-ride-calculation.ts`** - Расчет поездки (новый)
  - Расчет стоимости и маршрута
  - Автоматический расчет
- **`model/use-modal-classes.ts`** - Модальные классы (новый)
  - Управление body классами
  - Автоматическая очистка

#### `settings-modal/` - Настройки поездки
- **`ui/PassengerSettings.tsx`** - Настройки пассажира
  - Класс комфорта (эконом/комфорт/бизнес)
  - Дополнительные услуги (багаж, детское кресло)
- **`ui/DeliverySettings.tsx`** - Настройки доставки
  - Тип доставки (купить+привезти/забрать+привезти)
  - Инструкции по доставке

### ⚡ **Features Layer** (`src/features/`)

#### `address-autocomplete/` - Автокомплит адресов (рефакторен)
- **`ui/AddressField.tsx`** - Поле ввода адреса
  - Отображение подсказок
  - Обработка выбора адреса
  - Синхронизация с картой
- **`model/use-address-field.ts`** - Координатор автокомплита (упрощен)
  - Координация специализированных хуков
  - Обработка выбора адреса
  - Автофокус при монтировании
  - Типизирован `choose(item: AddressItem)`
- **`model/use-address-sync.ts`** - Синхронизация с store (новый)
  - Синхронизация поля ввода с store
  - Обработка выбора адреса
  - Очистка поля
- **`model/use-geolocation.ts`** - Работа с геолокацией (новый)
  - Получение текущего местоположения
  - Обработка ошибок геолокации
  - Состояние загрузки
- **`model/use-suggestions.ts`** - Работа с подсказками (новый)
  - Debounce для запросов (300ms)
  - Обработка состояний загрузки
  - Фильтрация по режиму выбора на карте
  - Корректное преобразование `{ lat,lng } → { lat,lon }` без any
- **`api/suggest.ts`** - API для получения подсказок
- **`lib/address-formatter.ts`** - Форматирование адресов
- **`lib/touch-handlers.ts`** - Обработка touch-событий

#### `create-order/` - Создание заказа (рефакторен)
- **`ui/SearchButton.tsx`** - Кнопка поиска водителя (упрощена)
  - Отображение состояния поиска
  - Обработка клика через хук
  - Валидация формы
- **`ui/CancelButton.tsx`** - Кнопка отмены заказа (упрощена)
  - Отображение состояния отмены
  - Обработка клика через хук
  - Валидация наличия заказа
- **`model/use-order-creation.ts`** - Логика создания заказа (новый)
  - Создание заказа
  - Расчет маршрута и цены
  - Обработка ошибок
- **`model/use-order-cancellation.ts`** - Логика отмены заказа (новый)
  - Отмена заказа
  - Обработка ошибок

### 🏢 **Entities Layer** (`src/entities/`)

#### `order/` - Заказы
- **`model/index.ts`** - Типы заказов
  - `Order` - основной тип заказа
  - `Driver` - информация о водителе
  - `Zone` - зоны обслуживания
- **`store/index.ts`** - Zustand store для заказов
  - Список заказов
  - Фильтрация и поиск
  - Геолокация водителя
- **`model/actions.ts`** - Асинхронные действия
  - Создание заказа
  - Обновление статуса
  - Получение заказов

#### `ride/` - Поездки
- **`model/index.ts`** - Типы поездок
  - `RideSettings` - настройки поездки
  - `PassengerRideSettings` - настройки пассажира
  - `CargoRideSettings` - настройки груза
- **`store/index.ts`** - Zustand store для поездок
  - Точки A/B
  - Расчет стоимости
  - Настройки поездки
- **`lib/index.ts`** - Утилиты для поездок
  - Валидация настроек
  - Получение тарифов

### 🔧 **Shared Layer** (`src/shared/`)

#### `api/` - API клиент
- **`client.ts`** - Централизованный HTTP клиент
  - Отмена запросов (AbortController)
  - Обработка ошибок
  - Retry логика
- **`index.ts`** - Экспорты API

#### `lib/` - Утилиты
- **`geo.ts`** - Гео-вычисления
  - Формула Haversine для расстояний
  - Проверка точки в полигоне
  - Форматирование расстояний
- **`dgis.ts`** - 2GIS API интеграция
  - Маршруты (`getRoute`)
  - Обратное геокодирование (`reverseGeocode`)
  - Подсказки (`suggest`)
- **`pricing.ts`** - Расчет стоимости
  - Тарифы по классам
  - Коэффициенты спроса
  - Форматирование цен

#### `config/` - Конфигурация
- **`env.ts`** - Переменные окружения
  - Валидация через Zod
  - Fallback значения
  - Проверка обязательных переменных

#### `workers/` - Web Workers
- **`geo.worker.ts`** - Тяжелые гео-вычисления
  - Расчет расстояний в фоне
  - Проверка точек в полигонах
  - Batch операции

---

## 🔄 Потоки данных

### 1. **Создание заказа**
```
User Input → AddressField → useAddressField → 2GIS API → Store → API → Backend
```

### 2. **Расчет стоимости**
```
Points A/B → getRoute (2GIS) → Pricing → Store → UI
```

### 3. **Геолокация**
```
Browser API → useMap → Store → AddressField → UI
```

### 4. **Автокомплит**
```
User Input → Debounce → suggest (2GIS) → AddressField → UI
```

---

## 🌐 API интеграции

### **2GIS API**
- **Routing API**: `https://routing.api.2gis.com/routing/7.0.0/global`
- **Geocoder API**: `https://catalog.api.2gis.com/3.0/items/geocode`
- **Suggest API**: `https://catalog.api.2gis.com/3.0/items/suggest`
- **MapGL**: Карта с маркерами и маршрутами

### **Mock Backend**
- **Orders API**: `/api/orders` (GET, POST, PUT, DELETE)
- **Cities API**: `/api/cities` (GET)

---

## 🗃️ Состояние приложения

### **useRideStore** (entities/ride/store)
```typescript
{
  // Точки маршрута
  fromPoint: { lat, lng } | undefined
  toPoint: { lat, lng } | undefined
  fromLabel: string
  toLabel: string
  
  // Расчет поездки
  distance: number | undefined
  duration: number | undefined
  price: number | undefined
  
  // Настройки
  rideType: "passenger" | "cargo" | "delivery" | "scheduled"
  rideSettings: RideSettings
  
  // UI состояние
  loading: boolean
  currentOrder: Order | null
  isSelectingOnMap: boolean
}
```

### **useOrdersStore** (entities/order/store)
```typescript
{
  // Данные
  orders: Order[]
  driver: Driver | null
  zones: CityZones | null
  
  // UI состояние
  loading: boolean
  error: string | null
  gpsStatus: "loading" | "ok" | "denied" | "unavailable"
  viewMode: "all" | "zones"
  filters: OrderFilters
}
```

---

## 🔧 Ключевые функции

### **Геолокация** (`src/widgets/map/model/use-map.ts`)
```typescript
// Получение текущего местоположения
const getUserLocation = () => {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      // Обновляем store
    },
    (error) => {
      // Обработка ошибок
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
};
```

### **Автокомплит** (`src/features/address-autocomplete/model/use-address-field.ts`)
```typescript
// Debounced поиск подсказок
useEffect(() => {
  const id = setTimeout(async () => {
    if (!q.trim()) return;
    const items = await fetchSuggestions({ kind, query: q, refPoint });
    setList(items);
  }, 300);
  return () => clearTimeout(id);
}, [q, refPoint]);
```

### **Расчет маршрута** (`src/shared/lib/dgis.ts`)
```typescript
// Получение маршрута от 2GIS
export async function getRoute(a: Point, b: Point) {
  const response = await fetch(`https://routing.api.2gis.com/...`, {
    method: "POST",
    body: JSON.stringify({ points: [a, b] })
  });
  const data = await response.json();
  return { distance: data.total_distance, duration: data.total_duration };
}
```

---

## 🎯 Где что изменять

### **Изменить автокомплит адресов**
- **UI**: `src/features/address-autocomplete/ui/AddressField.tsx`
- **Логика**: `src/features/address-autocomplete/model/use-address-field.ts`
- **API**: `src/features/address-autocomplete/api/suggest.ts`
- **Форматирование**: `src/features/address-autocomplete/lib/address-formatter.ts`

### **Изменить карту**
- **UI**: `src/widgets/map/ui/Map2GIS.tsx`
- **Логика**: `src/widgets/map/model/use-map.ts`
- **Утилиты**: `src/widgets/map/api/map-helpers.ts`

### **Изменить расчет стоимости**
- **Тарифы**: `src/shared/lib/pricing.ts`
- **Маршруты**: `src/shared/lib/dgis.ts` (функция `getRoute`)
- **UI**: `src/widgets/ride-form/ui/MobilePages.tsx`

### **Изменить типы заказов**
- **Модели**: `src/entities/ride/model/index.ts`
- **Store**: `src/entities/ride/store/index.ts`
- **UI**: `src/widgets/settings-modal/ui/`

### **Изменить API**
- **Клиент**: `src/shared/api/client.ts`
- **Mock**: `src/app/api/orders/route.ts`
- **Действия**: `src/entities/order/model/actions.ts`

### **Добавить новую фичу**
1. Создать папку в `src/features/new-feature/`
2. Структура: `ui/`, `model/`, `api/`, `lib/`
3. Экспорт через `index.ts`
4. Использовать в `widgets/` или `pages/`

---

## 📝 Конвенции

### **Именование файлов**
- Компоненты: `PascalCase.tsx`
- Хуки: `use-kebab-case.ts`
- Утилиты: `kebab-case.ts`
- Типы: `index.ts` в папке `model/`

### **Структура компонента**
```typescript
// 1. Импорты (shared → entities → features → widgets)
// 2. Типы
// 3. Компонент
// 4. Экспорт
```

### **Структура хука**
```typescript
// 1. Импорты
// 2. Типы
// 3. Хук
// 4. Возврат { state, actions }
```

---

## 🚀 Следующие шаги

1. **Добавить тесты** для features и widgets
2. **Подключить реальный бэкенд**
3. **Добавить новые типы заказов**
4. **Оптимизировать производительность**
5. **Добавить PWA функциональность**

---

*Этот документ должен обновляться при каждом значительном изменении архитектуры.*
