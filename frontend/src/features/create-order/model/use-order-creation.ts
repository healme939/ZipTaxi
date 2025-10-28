/**
 * Хук: создание заказа
 */

import { useRideStore } from "@entities/ride/store";
import { api } from "@shared/api";
import { calcPrice, getRoute } from "@shared/lib/dgis";
import { useCallback, useState } from "react";

export function useOrderCreation() {
  const [isCreating, setIsCreating] = useState(false);
  const {
    fromLabel,
    toLabel,
    fromPoint,
    toPoint,
    rideSettings,
    distance,
    duration,
    price,
    setLoading,
    tariff,
    surge,
    setCalc,
    setCurrentOrder,
    setOrderError,
    setSearchingDriver,
    setShowRideInfo,
    rideType,
  } = useRideStore();

  const canCreate = !!fromPoint && !!toPoint && !!fromLabel && !!toLabel;

  const createOrder = useCallback(async () => {
    if (!canCreate) return;
    try {
      setIsCreating(true);
      setLoading(true);

      // Рассчитываем маршрут/цену если отсутствуют
      if (!distance || !duration || !price) {
        const { d, t } = await getRoute(fromPoint!, toPoint!);
        const p = calcPrice(tariff, surge, d, t);
        setCalc(d, t, p);
        await new Promise((r) => setTimeout(r, 50));
      }

      setShowRideInfo(true);

      const payload = {
        userId: "user-1",
        fromAddress: fromLabel!,
        fromPoint: { lat: fromPoint!.lat, lng: fromPoint!.lon },
        toAddress: toLabel!,
        toPoint: { lat: toPoint!.lat, lng: toPoint!.lon },
        distance: distance ?? 0,
        duration: duration ?? 0,
        price: price ?? 0,
        orderType: (rideType === "passenger"
          ? "PASSENGER"
          : rideType === "cargo"
          ? "CARGO"
          : rideType === "delivery"
          ? "DELIVERY"
          : "PASSENGER") as "PASSENGER" | "CARGO" | "DELIVERY" | "SCHEDULED",
        settings: rideSettings,
        comment: "",
      };

      const result = await api.createOrder(payload);
      if (result.error) throw new Error(result.error);

      setCurrentOrder(result.data || null);
      setSearchingDriver(true);
      alert(`Заказ создан! ID: ${result.data?.id}. Ищем водителя...`);
    } catch (err) {
      const e = err as Error;
      console.error("❌ Ошибка создания заказа:", e);
      setOrderError(e.message ?? "Ошибка создания заказа");
      alert(e.message ?? "Ошибка создания заказа");
    } finally {
      setIsCreating(false);
      setLoading(false);
    }
  }, [canCreate, distance, duration, price, fromPoint, toPoint, fromLabel, toLabel, tariff, surge, setCalc, setShowRideInfo, rideType, rideSettings, setCurrentOrder, setSearchingDriver, setOrderError, setLoading]);

  return { isCreating, canCreate, createOrder };
}


