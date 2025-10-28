/**
 * Хук для управления состоянием и логикой авто-комплита адресов
 * Теперь использует специализированные хуки для разных аспектов функциональности
 */

import { useRideStore } from "@entities/ride/store";
import { useEffect, useMemo, useRef } from "react";

import { useAddressSync } from "./use-address-sync";
import { useGeolocation } from "./use-geolocation";
import { useSuggestions } from "./use-suggestions";

type UseAddressFieldConfig = {
  kind: "from" | "to";
  onFocus?: () => void;
  autoFocus?: boolean;
};

export function useAddressField(config: UseAddressFieldConfig) {
  const { kind, onFocus, autoFocus } = config;
  const inputRef = useRef<HTMLInputElement>(null);

  // Store
  const {
    fromPoint,
    isSelectingOnMap,
    selectingFor,
  } = useRideStore();

  // Специализированные хуки
  const { userLocation } = useGeolocation();
  
  const {
    query,
    selectedValue,
    selectedCity,
    selectedStreet,
    handleInputChange,
    choose,
    clear,
  } = useAddressSync({
    kind,
    isSelectingOnMap,
  });

  // ref-точка: для "to" считаем от fromPoint; иначе — геолокация или Москва (мемоизировано)
  const refPoint = useMemo(
    () =>
      kind === "to" && fromPoint
        ? fromPoint
        : userLocation || { lon: 37.618423, lat: 55.751244 },
    [kind, fromPoint, userLocation]
  );

  const {
    suggestions,
    isOpen,
    isLoading: suggestionsLoading,
    clearSuggestions,
  } = useSuggestions({
    kind,
    query,
    refPoint,
    // Приводим тип точки из стора (lon/lat) к ожидаемому хук-формату (lat/lng)
    fromPoint: fromPoint
      ? { lat: fromPoint.lat, lng: fromPoint.lon }
      : undefined,
    selectedCity: selectedCity || undefined,
    selectedStreet: selectedStreet || undefined,
    isSelectingOnMap,
    selectingFor,
    selectedValue,
  });

  // Автофокус при монтировании
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  // Обработка выбора адреса с очисткой подсказок
  const handleChoose = (item: import("./types").AddressItem) => {
    choose(item);
    clearSuggestions();
  };

  return {
    // Refs
    inputRef,
    
    // State
    q: query,
    list: suggestions,
    open: isOpen,
    isLoading: suggestionsLoading,
    selectedValue,
    selectedCity,
    selectedStreet,
    
    // Actions
    handleInputChange,
    choose: handleChoose,
    clear,
    onFocus,
  };
}