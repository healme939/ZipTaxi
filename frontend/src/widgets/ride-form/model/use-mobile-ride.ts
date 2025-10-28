/**
 * Хук для управления мобильной формой поездки
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRideStore } from "@entities/ride/store";
import { calculateRide as calcRide } from "../api/ride-calculator";
import type { Point } from "../api/ride-calculator";

export function useMobileRide() {
  const [currentPage, setCurrentPage] = useState<"main" | "addresses">("main");
  const [editingField, setEditingField] = useState<"from" | "to" | null>(null);

  const {
    fromLabel,
    toLabel,
    fromPoint,
    toPoint,
    surge,
    setCalc,
    setLoading,
    loading,
    distance,
    duration,
    price,
    clearFrom,
    clearTo,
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
    } catch (e: any) {
      console.error("❌ Ошибка расчета:", e);
      alert(e?.message ?? "Ошибка маршрута");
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

  // Управляем классом modal-open только для страницы адресов
  useEffect(() => {
    if (currentPage === "addresses") {
      document.documentElement.classList.add("modal-open");
      document.body.classList.add("modal-open");
    } else {
      document.documentElement.classList.remove("modal-open");
      document.body.classList.remove("modal-open");
    }

    // Очистка при размонтировании
    return () => {
      document.documentElement.classList.remove("modal-open");
      document.body.classList.remove("modal-open");
    };
  }, [currentPage]);

  // Автоматически закрываем вторую страницу когда оба адреса выбраны
  useEffect(() => {
    if (
      currentPage === "addresses" &&
      fromLabel &&
      toLabel &&
      fromPoint &&
      toPoint
    ) {
      setCurrentPage("main");
      setEditingField(null);
    }
  }, [currentPage, fromLabel, toLabel, fromPoint, toPoint]);

  return {
    // State
    currentPage,
    editingField,
    fromLabel,
    toLabel,
    fromPoint,
    toPoint,
    loading,
    distance,
    duration,
    price,
    // Actions
    setCurrentPage,
    setEditingField,
    clearFrom,
    clearTo,
  };
}

