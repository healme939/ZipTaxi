/**
 * API для расчета маршрута и цены поездки
 */

import { getRoute } from "@shared/lib/dgis";
import { calculateRidePrice } from "@shared/lib/pricing";
import type { RideSettings } from "@entities/ride/model";

export type Point = {
  lon: number;
  lat: number;
};

export type RideCalculation = {
  distance: number; // м
  duration: number; // сек
  price: number; // ₽
};

/**
 * Рассчитывает маршрут и цену поездки
 */
export async function calculateRide(
  fromPoint: Point,
  toPoint: Point,
  rideSettings: RideSettings,
  surge: number
): Promise<RideCalculation> {
  console.log("🚀 Начинаем расчет поездки:", { fromPoint, toPoint, rideSettings, surge });

  try {
    // Получаем маршрут от 2GIS
    const { d, t } = await getRoute(fromPoint, toPoint);

    // Рассчитываем цену
    const price = calculateRidePrice(rideSettings, d, t, surge);

    console.log("✅ Расчет завершен:", { distance: d, duration: t, price });

    return {
      distance: d,
      duration: t,
      price,
    };
  } catch (error) {
    console.error("❌ Ошибка расчета:", error);
    throw new Error(error instanceof Error ? error.message : "Ошибка маршрута");
  }
}

