/**
 * Хук для управления навигацией между страницами мобильной формы
 */

import { useRideStore } from "@entities/ride/store";
import { useCallback, useEffect, useState } from "react";

export function usePageNavigation() {
  const [currentPage, setCurrentPage] = useState<"main" | "addresses">("main");
  const [editingField, setEditingField] = useState<"from" | "to" | null>(null);

  const { fromLabel, toLabel, fromPoint, toPoint } = useRideStore();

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

  const goToAddresses = useCallback((field: "from" | "to") => {
    setCurrentPage("addresses");
    setEditingField(field);
  }, []);

  const goToMain = useCallback(() => {
    setCurrentPage("main");
    setEditingField(null);
  }, []);

  return {
    currentPage,
    editingField,
    setCurrentPage,
    setEditingField,
    goToAddresses,
    goToMain,
  };
}
