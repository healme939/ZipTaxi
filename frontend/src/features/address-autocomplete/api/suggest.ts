/**
 * API для получения подсказок адресов от 2GIS
 */

import { distanceMeters,suggest as dgisSuggest } from "@shared/lib/dgis";

import type { AddressItem, CityInfo, StreetInfo } from "../model/types";

const PRIORITY_MAP = {
  adm_div: 1, // города и населенные пункты
  street: 2, // улицы
  building: 3, // дома
  branch: 4, // заведения
  station: 5, // остановки
  attraction: 6, // достопримечательности
} as const;

type SuggestionItem = AddressItem & {
  type: keyof typeof PRIORITY_MAP;
  _dist?: number; // вычисляемое поле - расстояние
};

export type SuggestConfig = {
  kind: "from" | "to";
  query: string;
  refPoint: { lon: number; lat: number };
  fromPoint?: { lon: number; lat: number };
  selectedCity?: CityInfo | null | undefined;
  selectedStreet?: StreetInfo | null | undefined;
};

/**
 * Фильтрует подсказки, удаляя уже выбранные город и улицу
 */
function filterSuggestions(
  items: SuggestionItem[],
  selectedCity: CityInfo | null | undefined,
  selectedStreet: StreetInfo | null | undefined
): SuggestionItem[] {
  return items.filter((item) => {
    // Убираем выбранный город
    if (
      selectedCity &&
      item.type === "adm_div" &&
      item.title === selectedCity.title
    ) {
      return false;
    }

    // Убираем выбранную улицу
    if (
      selectedStreet &&
      item.type === "street" &&
      item.title === selectedStreet.title
    ) {
      return false;
    }

    return true;
  });
}

/**
 * Сортирует подсказки по приоритету типов
 */
function sortByPriority(items: SuggestionItem[]): SuggestionItem[] {
  return items.sort((a, b) => {
    const aPriority = PRIORITY_MAP[a.type] || 999;
    const bPriority = PRIORITY_MAP[b.type] || 999;

    return aPriority - bPriority;
  });
}

/**
 * Добавляет расстояние к подсказкам для "to"
 */
function addDistances(
  items: SuggestionItem[],
  kind: "from" | "to",
  fromPoint?: { lon: number; lat: number }
): SuggestionItem[] {
  if (kind === "to" && fromPoint) {
    return items.map((item) => {
      if (item.point) {
        item._dist = distanceMeters(
          fromPoint.lon,
          fromPoint.lat,
          item.point.lon,
          item.point.lat
        );
      }
      return item;
    });
  }
  return items;
}

/**
 * Получает подсказки от 2GIS API
 */
export async function fetchSuggestions(
  config: SuggestConfig
): Promise<AddressItem[]> {
  const { kind, query, refPoint, fromPoint, selectedCity, selectedStreet } =
    config;

  try {
    console.log("🔍 Запрашиваем подсказки для:", query);
    console.log("🔍 Точка отсчета:", refPoint);

    // Определяем точку поиска
    let searchRefPoint = refPoint;
    if (selectedStreet?.point) {
      searchRefPoint = selectedStreet.point;
    } else if (selectedCity?.point) {
      searchRefPoint = selectedCity.point;
    }

    // Запрашиваем подсказки
    const items = await dgisSuggest(query, searchRefPoint);
    console.log("🔍 Получены подсказки:", items);

    // Фильтруем, сортируем, добавляем расстояния
    const filtered = filterSuggestions(items, selectedCity, selectedStreet);
    const sorted = sortByPriority(filtered);
    const withDist = addDistances(sorted, kind, fromPoint);

    return withDist;
  } catch (error) {
    console.error("Suggest API error:", error);
    return [];
  }
}
