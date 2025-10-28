/**
 * Хук: отмена заказа
 */

import { useRideStore } from "@entities/ride/store";
import { api } from "@shared/api";
import { useCallback } from "react";

export function useOrderCancellation() {
  const { currentOrder, setCurrentOrder, setSearchingDriver, setOrderError, setLoading } = useRideStore();

  const cancelOrder = useCallback(async () => {
    if (!currentOrder) return;
    try {
      setLoading(true);
      setOrderError(null);
      const result = await api.cancelOrder(currentOrder.id);
      if (result.error) throw new Error(result.error);
      setCurrentOrder(null);
      setSearchingDriver(false);
      alert("Заказ отменен");
    } catch (err) {
      const e = err as Error;
      console.error('❌ Ошибка отмены заказа:', e);
      setOrderError(e.message ?? "Ошибка отмены заказа");
      alert(e.message ?? "Ошибка отмены заказа");
    } finally {
      setLoading(false);
    }
  }, [currentOrder, setLoading, setOrderError, setCurrentOrder, setSearchingDriver]);

  return { cancelOrder, canCancel: !!currentOrder };
}


