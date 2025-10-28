/**
 * Хук для работы с подсказками адресов
 */

import { useCallback, useEffect, useState } from "react";

import { fetchSuggestions } from "../api/suggest";
import type { AddressItem, CityInfo, StreetInfo } from "./types";

interface UseSuggestionsConfig {
  kind: "from" | "to";
  query: string;
  refPoint: { lon: number; lat: number };
  fromPoint?: { lat: number; lng: number };
  selectedCity?: CityInfo;
  selectedStreet?: StreetInfo;
  isSelectingOnMap: boolean;
  selectingFor: "from" | "to" | null;
  selectedValue: string;
}

export function useSuggestions(config: UseSuggestionsConfig) {
  const {
    kind,
    query,
    refPoint,
    fromPoint,
    selectedCity,
    selectedStreet,
    isSelectingOnMap,
    selectingFor,
    selectedValue,
  } = config;

  const [list, setList] = useState<AddressItem[]>([]);
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Подгрузка подсказок с debounce
  useEffect(() => {
    const id = setTimeout(async () => {
      // Не показываем подсказки если в режиме выбора на карте
      if (isSelectingOnMap && selectingFor === kind) {
        setList([]);
        setOpen(false);
        return;
      }

      if (!query.trim()) {
        setList([]);
        setOpen(false);
        return;
      }

      // Пропускаем подсказки если это финальный выбранный адрес
      if (query === selectedValue && query.trim() && !selectedCity && !selectedStreet) {
        setList([]);
        setOpen(false);
        return;
      }

      try {
        setIsLoading(true);
        const items = await fetchSuggestions({
          kind,
          query,
          refPoint,
          // Приводим тип fromPoint к ожидаемому API формату (lon/lat)
          fromPoint: fromPoint
            ? { lon: fromPoint.lng, lat: fromPoint.lat }
            : undefined,
          selectedCity: selectedCity || undefined,
          selectedStreet: selectedStreet || undefined,
        });

        setList(items);
        setOpen(true);
      } catch (error) {
        console.error("Ошибка загрузки подсказок:", error);
        setList([]);
        setOpen(false);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(id);
  }, [
    query,
    refPoint,
    kind,
    fromPoint,
    selectedCity,
    selectedStreet,
    isSelectingOnMap,
    selectedValue,
    selectingFor,
  ]);

  const clearSuggestions = useCallback(() => {
    setList([]);
    setOpen(false);
  }, []);

  return {
    suggestions: list,
    isOpen: open,
    isLoading,
    clearSuggestions,
  };
}
