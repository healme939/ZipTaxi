/**
 * Хук для создания заказа
 */

import { useRideStore } from "@entities/ride/store";
import { apiUtils } from "@shared/api";
import { useState } from "react";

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
  } = useRideStore();

  const createOrder = async () => {
    if (!fromPoint || !toPoint || !fromLabel || !toLabel) {
      console.log("❌ Недостаточно данных для заказа:", {
        fromPoint,
        toPoint,
        fromLabel,
        toLabel,
      });
      return;
    }

    try {
      console.log("🚀 Создаем заказ:", {
        fromPoint,
        toPoint,
        fromLabel,
        toLabel,
        rideSettings,
        distance,
        duration,
        price,
      });

      setIsCreating(true);
      setLoading(true);

      const order = await apiUtils.createOrderWithPrice(
        { lat: fromPoint.lat, lng: fromPoint.lon },
        { lat: toPoint.lat, lng: toPoint.lon },
        fromLabel,
        toLabel,
        rideSettings.type.toUpperCase() as
          | "PASSENGER"
          | "CARGO"
          | "DELIVERY"
          | "SCHEDULED",
        rideSettings,
        `Заказ ${rideSettings.type}`
      );

      if (order) {
        console.log("✅ Заказ успешно создан:", order);
        alert(
          `Заказ создан! ID: ${order.data?.id}\nЦена: ${order.data?.price}₽\nСтатус: ${order.data?.status}`
        );
      } else {
        console.error("❌ Ошибка создания заказа");
        alert("Не удалось создать заказ. Попробуйте еще раз.");
      }
    } catch (err) {
      console.error("💥 Ошибка при создании заказа:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Неизвестная ошибка";
      alert(`Ошибка создания заказа: ${errorMessage}`);
    } finally {
      setIsCreating(false);
      setLoading(false);
    }
  };

  return {
    isCreating,
    createOrder,
    canCreate: !!fromPoint && !!toPoint && !!fromLabel && !!toLabel,
  };
}

