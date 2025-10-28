// AI:DOC-REF CONTEXT#utils_hooks DECISIONS#pricing-system-2024-12-19 RULES#utility-structure
import { CargoRideSettings, DeliveryRideSettings, PassengerRideSettings, RideSettings, ScheduledRideSettings } from "@entities/ride/model";

/**
 * СИСТЕМА ЦЕНООБРАЗОВАНИЯ ДЛЯ ТАКСИ
 * 
 * Все переменные, влияющие на цену, с подробными комментариями
 */

// ===== БАЗОВЫЕ ТАРИФЫ =====
export const BASE_TARIFFS = {
  economy: {
    basePrice: 90,        // Базовая стоимость посадки (₽)
    pricePerKm: 17,       // Стоимость за километр (₽/км)
    pricePerMin: 4,       // Стоимость за минуту ожидания/поездки (₽/мин)
    minPrice: 129,        // Минимальная стоимость поездки (₽)
  },
  comfort: {
    basePrice: 120,       // Базовая стоимость посадки (₽)
    pricePerKm: 22,       // Стоимость за километр (₽/км)
    pricePerMin: 6,       // Стоимость за минуту ожидания/поездки (₽/мин)
    minPrice: 179,        // Минимальная стоимость поездки (₽)
  },
  business: {
    basePrice: 200,       // Базовая стоимость посадки (₽)
    pricePerKm: 35,       // Стоимость за километр (₽/км)
    pricePerMin: 9,       // Стоимость за минуту ожидания/поездки (₽/мин)
    minPrice: 279,        // Минимальная стоимость поездки (₽)
  }
} as const;

// ===== КОЭФФИЦИЕНТЫ ДЛЯ ПАССАЖИРСКИХ ПЕРЕВОЗОК =====
export const PASSENGER_MULTIPLIERS = {
  // Багаж - занимает место и требует дополнительного времени
  luggage: {
    small: 1.05,              // +5% за маленький багаж (ручная кладь)
    medium: 1.12,             // +12% за средний багаж (чемодан)
    large: 1.25,              // +25% за большой багаж (несколько чемоданов)
  },
  
  // Детское кресло - дополнительная услуга
  childSeat: {
    price: 150,               // Фиксированная стоимость детского кресла (₽)
  },
  
  // Доступ для инвалидной коляски - специальный транспорт
  wheelchairAccess: {
    multiplier: 1.8,          // +80% к стоимости (специальный транспорт)
    minPrice: 500,            // Минимальная стоимость для инвалидов (₽)
  }
} as const;

// ===== КОЭФФИЦИЕНТЫ ДЛЯ ГРУЗОПЕРЕВОЗОК =====
export const CARGO_MULTIPLIERS = {
  // Тип груза влияет на выбор транспорта
  cargoType: {
    furniture: {
      multiplier: 1.4,        // +40% (требуется грузовой автомобиль)
      minPrice: 300,          // Минимальная стоимость (₽)
    },
    appliances: {
      multiplier: 1.3,        // +30% (осторожная перевозка)
      minPrice: 250,          // Минимальная стоимость (₽)
    },
    boxes: {
      multiplier: 1.15,       // +15% (обычная перевозка)
      minPrice: 200,          // Минимальная стоимость (₽)
    },
    other: {
      multiplier: 1.2,        // +20% (стандартная перевозка)
      minPrice: 200,          // Минимальная стоимость (₽)
    }
  },
  
  // Вес груза влияет на выбор транспорта
  weight: {
    light: { max: 20, multiplier: 1.0 },      // До 20 кг - обычный тариф
    medium: { max: 50, multiplier: 1.2 },     // 20-50 кг - +20%
    heavy: { max: 100, multiplier: 1.5 },     // 50-100 кг - +50%
    veryHeavy: { max: Infinity, multiplier: 2.0 }, // Свыше 100 кг - +100%
  },
  
  // Помощь с погрузкой/разгрузкой
  loadingHelp: {
    price: 100,               // Стоимость помощи с погрузкой (₽)
    perPerson: 50,            // Дополнительно за каждого помощника (₽)
  },
  
  // Хрупкий груз требует особой осторожности
  fragile: {
    multiplier: 1.3,          // +30% к стоимости
    insurance: 50,            // Страховка за хрупкий груз (₽)
  }
} as const;

// ===== КОЭФФИЦИЕНТЫ ДЛЯ ДОСТАВКИ =====
export const DELIVERY_MULTIPLIERS = {
  // Тип доставки влияет на стоимость
  deliveryType: {
    buy_and_deliver: {
      multiplier: 1.3,        // +30% (купить и привезти - больше времени)
      description: "Купить товары и доставить",
    },
    pickup_and_deliver: {
      multiplier: 1.1,        // +10% (забрать и привезти)
      description: "Забрать и доставить",
    }
  }
} as const;

// ===== КОЭФФИЦИЕНТЫ ДЛЯ ПРЕДВАРИТЕЛЬНЫХ ЗАКАЗОВ =====
export const SCHEDULED_MULTIPLIERS = {
  // Предварительный заказ - без изменения цены
  scheduled: {
    multiplier: 1.0,          // Без изменения цены
    advanceHours: 2,          // Минимальное время предварительного заказа (часы)
  },
  
  // Повторяющийся заказ - без изменения цены
  recurring: {
    multiplier: 1.0,          // Без изменения цены
    minOrders: 5,             // Минимальное количество заказов для скидки
  }
} as const;

// ===== ВНЕШНИЕ ФАКТОРЫ =====
export const EXTERNAL_FACTORS = {
  // Время суток
  timeOfDay: {
    night: { start: 23, end: 6, multiplier: 1.3 },    // +30% с 23:00 до 6:00
    morning: { start: 7, end: 9, multiplier: 1.2 },   // +20% с 7:00 до 9:00
    evening: { start: 17, end: 19, multiplier: 1.2 }, // +20% с 17:00 до 19:00
    default: { multiplier: 1.0 },                      // Стандартный тариф
  },
  
  // День недели
  dayOfWeek: {
    weekend: { multiplier: 1.15 },                     // +15% в выходные
    weekday: { multiplier: 1.0 },                      // Стандартный тариф
  }
} as const;

/**
 * ОСНОВНАЯ ФУНКЦИЯ РАСЧЕТА СТОИМОСТИ
 * 
 * @param settings - настройки заказа
 * @param distance - расстояние в метрах
 * @param duration - время в секундах
 * @param surge - коэффициент повышения цены (динамический)
 * @returns рассчитанная стоимость
 */
export function calculateRidePrice(
  settings: RideSettings,
  distance: number,
  duration: number,
  surge: number = 1.0
): number {
  let basePrice = 0;
  let totalMultiplier = 1.0;
  let additionalFees = 0;

  // Получаем базовый тариф в зависимости от типа заказа
  if (settings.type === "passenger" && settings.passenger) {
    const tariff = BASE_TARIFFS[settings.passenger.comfort];
    basePrice = tariff.basePrice;
    
    // Применяем множители для пассажирских перевозок
    totalMultiplier *= calculatePassengerMultiplier(settings.passenger);
    additionalFees += calculatePassengerFees(settings.passenger);
  } else if (settings.type === "cargo" && settings.cargo) {
    // Для грузоперевозок используем комфорт как базовый тариф
    const tariff = BASE_TARIFFS.comfort;
    basePrice = tariff.basePrice;
    
    totalMultiplier *= calculateCargoMultiplier(settings.cargo);
    additionalFees += calculateCargoFees(settings.cargo);
  } else if (settings.type === "delivery" && settings.delivery) {
    const tariff = BASE_TARIFFS.economy;
    basePrice = tariff.basePrice;
    
    totalMultiplier *= calculateDeliveryMultiplier(settings.delivery);
    additionalFees += calculateDeliveryFees(settings.delivery);
  } else if (settings.type === "scheduled" && settings.scheduled) {
    const tariff = BASE_TARIFFS.comfort;
    basePrice = tariff.basePrice;
    
    totalMultiplier *= calculateScheduledMultiplier(settings.scheduled);
  }

  // Применяем внешние факторы
  totalMultiplier *= getTimeOfDayMultiplier();
  totalMultiplier *= getDayOfWeekMultiplier();
  totalMultiplier *= surge; // Динамический коэффициент

  // Рассчитываем финальную стоимость
  const km = distance / 1000;
  const min = duration / 60;
  
  const tariff = settings.type === "passenger" && settings.passenger 
    ? BASE_TARIFFS[settings.passenger.comfort]
    : BASE_TARIFFS.comfort;
    
  const rawPrice = (basePrice + tariff.pricePerKm * km + tariff.pricePerMin * min) * totalMultiplier + additionalFees;
  
  return Math.max(Math.round(rawPrice), tariff.minPrice);
}

// ===== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =====

function calculatePassengerMultiplier(settings: PassengerRideSettings): number {
  let multiplier = 1.0;
  
  // Багаж
  if (settings.hasLuggage) {
    multiplier *= PASSENGER_MULTIPLIERS.luggage[settings.luggageSize];
  }
  
  // Доступ для инвалидной коляски
  if (settings.needWheelchairAccess) {
    multiplier *= PASSENGER_MULTIPLIERS.wheelchairAccess.multiplier;
  }
  
  return multiplier;
}

function calculatePassengerFees(settings: PassengerRideSettings): number {
  let fees = 0;
  
  // Детское кресло
  if (settings.needChildSeat) {
    fees += PASSENGER_MULTIPLIERS.childSeat.price;
  }
  
  return fees;
}

function calculateCargoMultiplier(settings: CargoRideSettings): number {
  let multiplier = 1.0;
  
  // Тип груза
  multiplier *= CARGO_MULTIPLIERS.cargoType[settings.cargoType].multiplier;
  
  // Вес груза
  const weightCategory = Object.entries(CARGO_MULTIPLIERS.weight)
    .find(([_, config]) => settings.cargoWeight <= config.max);
  if (weightCategory) {
    multiplier *= weightCategory[1].multiplier;
  }
  
  // Хрупкий груз
  if (settings.isFragile) {
    multiplier *= CARGO_MULTIPLIERS.fragile.multiplier;
  }
  
  return multiplier;
}

function calculateCargoFees(settings: CargoRideSettings): number {
  let fees = 0;
  
  // Помощь с погрузкой
  if (settings.needLoadingHelp) {
    fees += CARGO_MULTIPLIERS.loadingHelp.price;
  }
  
  // Помощь с разгрузкой
  if (settings.needUnloadingHelp) {
    fees += CARGO_MULTIPLIERS.loadingHelp.price;
  }
  
  // Страховка за хрупкий груз
  if (settings.isFragile) {
    fees += CARGO_MULTIPLIERS.fragile.insurance;
  }
  
  return fees;
}

function calculateDeliveryMultiplier(settings: DeliveryRideSettings): number {
  let multiplier = 1.0;
  
  // Тип доставки
  multiplier *= DELIVERY_MULTIPLIERS.deliveryType[settings.deliveryType].multiplier;
  
  return multiplier;
}

function calculateDeliveryFees(settings: DeliveryRideSettings): number {
  const fees = 0;
  
  // Дополнительные сборы для доставки пока не нужны
  return fees;
}

function calculateScheduledMultiplier(settings: ScheduledRideSettings): number {
  let multiplier = 1.0;
  
  // Предварительный заказ - без изменения цены
  multiplier *= SCHEDULED_MULTIPLIERS.scheduled.multiplier;
  
  // Повторяющийся заказ - без изменения цены
  if (settings.isRecurring) {
    multiplier *= SCHEDULED_MULTIPLIERS.recurring.multiplier;
  }
  
  return multiplier;
}

function getTimeOfDayMultiplier(): number {
  const hour = new Date().getHours();
  
  if (hour >= EXTERNAL_FACTORS.timeOfDay.night.start || hour < EXTERNAL_FACTORS.timeOfDay.night.end) {
    return EXTERNAL_FACTORS.timeOfDay.night.multiplier;
  }
  
  if (hour >= EXTERNAL_FACTORS.timeOfDay.morning.start && hour < EXTERNAL_FACTORS.timeOfDay.morning.end) {
    return EXTERNAL_FACTORS.timeOfDay.morning.multiplier;
  }
  
  if (hour >= EXTERNAL_FACTORS.timeOfDay.evening.start && hour < EXTERNAL_FACTORS.timeOfDay.evening.end) {
    return EXTERNAL_FACTORS.timeOfDay.evening.multiplier;
  }
  
  return EXTERNAL_FACTORS.timeOfDay.default.multiplier;
}

function getDayOfWeekMultiplier(): number {
  const day = new Date().getDay();
  return (day === 0 || day === 6) 
    ? EXTERNAL_FACTORS.dayOfWeek.weekend.multiplier 
    : EXTERNAL_FACTORS.dayOfWeek.weekday.multiplier;
}

/**
 * Получить детальную разбивку стоимости
 */
export function getPriceBreakdown(
  settings: RideSettings,
  distance: number,
  duration: number,
  surge: number = 1.0
): {
  basePrice: number;
  distancePrice: number;
  timePrice: number;
  multipliers: Array<{ name: string; value: number; description: string }>;
  additionalFees: Array<{ name: string; value: number; description: string }>;
  total: number;
} {
  // Эта функция будет возвращать детальную разбивку стоимости
  // для отображения пользователю
  const total = calculateRidePrice(settings, distance, duration, surge);
  
  return {
    basePrice: 0,
    distancePrice: 0,
    timePrice: 0,
    multipliers: [],
    additionalFees: [],
    total
  };
}
