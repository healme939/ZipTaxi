/**
 * Хук для расчета поездки
 */

import { useRideStore } from "@entities/ride/store";
import { useCallback, useEffect } from "react";

import { calculateRide as calcRide } from "../api/ride-calculator";

export function useRideCalculation() {
  const {
    fromPoint,
    toPoint,
    surge,
    setCalc,
    setLoading,
    loading,
    distance,
    rideSettings,
  } = useRideStore();

  // Расчет поездки (мемоизирован)
  const calculateRide = useCallback(async () => {
    if (!fromPoint || !toPoint) {
      console.log("❌ Нет точек для расчета:", { fromPoint, toPoint });
      return;
    }

    try {
      setLoading(true);
      const result = await calcRide(fromPoint, toPoint, rideSettings, surge);
      setCalc(result.distance, result.duration, result.price);
    } catch (err) {
      const e = err as Error;
      console.error("❌ Ошибка расчета:", e);
      alert(e.message ?? "Ошибка маршрута");
    } finally {
      setLoading(false);
    }
  }, [fromPoint, toPoint, rideSettings, surge, setCalc, setLoading]);

  // Автоматически рассчитываем поездку когда оба адреса выбраны
  useEffect(() => {
    if (fromPoint && toPoint && !distance && !loading) {
      calculateRide();
    }
  }, [fromPoint, toPoint, distance, loading, calculateRide]);

  return {
    calculateRide,
  };
}
