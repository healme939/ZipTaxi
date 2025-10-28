# 🚀 Быстрый справочник ZipTaxi

## 🎯 **Где что находится (30 секунд)**

### **Изменить автокомплит адресов**
- **UI**: `src/features/address-autocomplete/ui/AddressField.tsx`
- **Координатор**: `src/features/address-autocomplete/model/use-address-field.ts`
- **Синхронизация**: `src/features/address-autocomplete/model/use-address-sync.ts`
- **Геолокация**: `src/features/address-autocomplete/model/use-geolocation.ts`
- **Подсказки**: `src/features/address-autocomplete/model/use-suggestions.ts`
- **API**: `src/features/address-autocomplete/api/suggest.ts`

### **Изменить карту**
- **UI**: `src/widgets/map/ui/Map2GIS.tsx`
- **Логика**: `src/widgets/map/model/use-map.ts`

### **Изменить расчет стоимости**
- **Тарифы**: `src/shared/lib/pricing.ts`
- **Маршруты**: `src/shared/lib/dgis.ts`

### **Изменить создание заказа**
- **UI**: `src/features/create-order/ui/SearchButton.tsx` - кнопка поиска
- **UI**: `src/features/create-order/ui/CancelButton.tsx` - кнопка отмены
- **Логика**: `src/features/create-order/model/use-order-creation.ts` - создание заказа
- **Логика**: `src/features/create-order/model/use-order-cancellation.ts` - отмена заказа

---

## 🔧 **Основные команды**

```bash
# Разработка
npm run dev          # Запуск dev сервера
npm run build        # Сборка для продакшна
npm run start        # Запуск продакшн сервера

# Качество кода
npm run typecheck     # Проверка TypeScript
npm run lint          # ESLint проверка
npm run format        # Prettier форматирование
npm run test          # Запуск тестов

# Git hooks
npm run pre-commit    # Проверки перед коммитом
```

---

## 📁 **Структура проекта**

```
src/
├── app/           # Next.js app router
├── pages/         # Страницы
├── widgets/       # Крупные UI блоки
├── features/      # Бизнес-функции
├── entities/      # Бизнес-сущности
└── shared/        # Переиспользуемые модули
```

---

## 🗃️ **Основные состояния**

### **useRideStore** - Поездка
```typescript
{
  fromPoint: { lat, lng } | undefined
  toPoint: { lat, lng } | undefined
  fromLabel: string
  toLabel: string
  price: number | undefined
  rideType: "passenger" | "cargo" | "delivery"
  rideSettings: RideSettings
}
```

### **useOrdersStore** - Заказы
```typescript
{
  orders: Order[]
  driver: Driver | null
  loading: boolean
  error: string | null
}
```

---

## 🌐 **API интеграции**

### **2GIS API**
- **Маршруты**: `getRoute()` в `src/shared/lib/dgis.ts`
- **Геокодирование**: `reverseGeocode()` в `src/shared/lib/dgis.ts`
- **Подсказки**: `suggest()` в `src/shared/lib/dgis.ts`

### **Mock Backend**
- **Заказы**: `/api/orders` в `src/app/api/orders/route.ts`

---

## 🎨 **Стили и UI**

### **Tailwind CSS**
- Глобальные стили: `src/app/globals.css`
- Компоненты используют Tailwind классы
- Кастомные CSS переменные в `globals.css`

### **Мобильная адаптация**
- Touch события: `src/features/address-autocomplete/lib/touch-handlers.ts`
- Responsive дизайн через Tailwind breakpoints
- Мобильная форма: `src/widgets/ride-form/ui/MobilePages.tsx`
- Навигация формы: `src/widgets/ride-form/model/use-page-navigation.ts`
- Расчет поездки: `src/widgets/ride-form/model/use-ride-calculation.ts`

---

## 🧪 **Тестирование**

### **Vitest**
- Конфигурация: `vitest.config.ts`
- Тесты: `src/**/*.test.ts`
- Запуск: `npm run test`

### **Покрытие**
- Базовые утилиты: `src/shared/lib/basic.test.ts`
- Гео-функции: `src/shared/lib/geo.test.ts`

---

## 🔧 **Конфигурация**

### **TypeScript**
- Конфиг: `tsconfig.json`
- FSD алиасы: `@shared/*`, `@entities/*`, etc.

### **ESLint**
- Конфиг: `.eslintrc.cjs`
- FSD правила импортов
- TypeScript правила

### **Prettier**
- Конфиг: `.prettierrc`
- Автоформатирование кода

---

## 🚨 **Частые проблемы**

### **"Cannot find module"**
- Проверить алиасы в `tsconfig.json`
- Проверить импорты на FSD правила

### **Тесты не работают**
- Проверить алиасы в `vitest.config.ts`
- Проверить что файлы существуют

### **Карта не загружается**
- Проверить `NEXT_PUBLIC_MAPGL_KEY` в `.env`
- Проверить консоль браузера на ошибки

### **Автокомплит не работает**
- Проверить 2GIS API ключ
- Проверить сетевые запросы в DevTools

---

## 📝 **Конвенции**

### **Именование**
- Компоненты: `PascalCase.tsx`
- Хуки: `use-kebab-case.ts`
- Утилиты: `kebab-case.ts`

### **Импорты**
- Порядок: `shared` → `entities` → `features` → `widgets` → `pages` → `app`
- Алиасы: `@shared/*`, `@entities/*`, etc.
- Относительные пути запрещены

### **Структура файла**
```typescript
// 1. Импорты
// 2. Типы
// 3. Компонент/функция
// 4. Экспорт
```

---

## 🎯 **Быстрые изменения**

### **Добавить новое поле в форму**
1. Обновить `src/entities/ride/model/index.ts`
2. Обновить `src/entities/ride/store/index.ts`
3. Обновить UI компонент

### **Изменить тарифы**
1. Обновить `src/shared/lib/pricing.ts`
2. Проверить расчет в `src/shared/lib/dgis.ts`

### **Добавить новый тип заказа**
1. Обновить `src/entities/ride/model/index.ts`
2. Обновить `src/entities/ride/store/index.ts`
3. Создать UI компонент в `src/widgets/settings-modal/ui/`

### **Добавить новую фичу**
1. Создать папку в `src/features/new-feature/`
2. Структура: `ui/`, `model/`, `api/`, `lib/`
3. Экспорт через `index.ts`
4. Использовать в `widgets/`

---

## 🔍 **Отладка**

### **React DevTools**
- Установить расширение
- Проверить состояние stores
- Отследить re-renders

### **Console логи**
```typescript
console.log('🔍 AddressField:', data);
console.log('💰 Price calculation:', { distance, price });
console.log('📍 Geolocation:', { lat, lng });
```

### **Network tab**
- Проверить API запросы к 2GIS
- Проверить статус ответов
- Проверить payload запросов

---

## 📚 **Дополнительная документация**

- **Полная архитектура**: `ARCHITECTURE_GUIDE.md`
- **Карта файлов**: `FILE_MAP.md`
- **Потоки данных**: `DATA_FLOW.md`
- **Анализ проекта**: `ANALYSIS_COMPLETE.md`

---

*Этот справочник для быстрого поиска информации. Для детального понимания используйте полную документацию.*
