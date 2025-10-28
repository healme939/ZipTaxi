/**
 * Утилиты для работы с поездками
 */

import type { RideSettings,RideType } from "../model";

/**
 * Получает человеко-читаемое название типа поездки
 */
export function getRideTypeLabel(type: RideType): string {
  const typeMap: Record<RideType, string> = {
    passenger: "Пассажир",
    cargo: "Груз",
    delivery: "Доставка",
    scheduled: "Расписание",
  };
  return typeMap[type] || type;
}

/**
 * Проверяет, валидны ли настройки поездки
 */
export function validateRideSettings(
  type: RideType,
  settings: RideSettings
): boolean {
  // Базовая валидация
  if (!settings) return false;
  if (settings.type !== type) return false;

  // Валидация для каждого типа
  switch (type) {
    case "passenger":
      if (!settings.passenger) return false;
      // Проверяем класс комфорта
      if (
        !["economy", "comfort", "business"].includes(
          settings.passenger.comfort
        )
      ) {
        return false;
      }
      break;
    case "cargo":
      if (!settings.cargo) return false;
      if (settings.cargo.cargoWeight <= 0) return false;
      break;
    case "delivery":
      if (!settings.delivery) return false;
      break;
    case "scheduled":
      if (!settings.scheduled) return false;
      // Проверяем дату
      if (!settings.scheduled.scheduledTime) return false;
      if (new Date(settings.scheduled.scheduledTime) < new Date()) {
        return false;
      }
      break;
  }

  return true;
}

/**
 * Получает базовый тариф для типа поездки
 */
export function getBaseTariff(_type: RideType): {
  pricePerKm: number;
  pricePerMin: number;
  minPrice: number;
} {
  // Заглушка, реальные тарифы в shared/lib/pricing.ts
  return {
    pricePerKm: 17,
    pricePerMin: 4,
    minPrice: 129,
  };
}

/**
 * Проверяет, нужен ли специальный транспорт
 */
export function needsSpecialTransport(settings: RideSettings): boolean {
  if (settings.type === "passenger" && settings.passenger) {
    return settings.passenger.needWheelchairAccess;
  }
  return false;
}

