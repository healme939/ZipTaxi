/**
 * Хук для управления мобильной формой поездки (рефакторен)
 */

import { useRideStore } from "@entities/ride/store";

import { useModalClasses } from "./use-modal-classes";
import { usePageNavigation } from "./use-page-navigation";
import { useRideCalculation } from "./use-ride-calculation";

export function useMobileRide() {
  const { 
    clearFrom, 
    clearTo,
    fromLabel,
    toLabel,
    loading,
    distance,
    duration,
    price
  } = useRideStore();
  
  const {
    currentPage,
    editingField,
    setCurrentPage,
    setEditingField,
    goToAddresses,
    goToMain,
  } = usePageNavigation();

  useRideCalculation();
  useModalClasses(currentPage === "addresses");

  return {
    // State
    currentPage,
    editingField,
    fromLabel,
    toLabel,
    loading,
    distance,
    duration,
    price,
    // Actions
    setCurrentPage,
    setEditingField,
    goToAddresses,
    goToMain,
    clearFrom,
    clearTo,
  };
}

