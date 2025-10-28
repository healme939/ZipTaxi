/**
 * Хук для управления состоянием и логикой авто-комплита адресов
 */

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { useRideStore } from "@entities/ride/store";
import { fetchSuggestions } from "../api/suggest";
import { formatShortAddress } from "../lib/address-formatter";
import { closeKeyboard } from "../lib/keyboard";
import type { AddressItem, CityInfo, StreetInfo } from "./types";

type UseAddressFieldConfig = {
  kind: "from" | "to";
  onFocus?: () => void;
  autoFocus?: boolean;
};

export function useAddressField(config: UseAddressFieldConfig) {
  const { kind, onFocus, autoFocus } = config;
  const inputRef = useRef<HTMLInputElement>(null);

  // State
  const [q, setQ] = useState("");
  const [list, setList] = useState<AddressItem[]>([]);
  const [open, setOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState("");
  const [selectedCity, setSelectedCity] = useState<CityInfo | null>(null);
  const [selectedStreet, setSelectedStreet] = useState<StreetInfo | null>(null);
  const [skipSuggestLoad, setSkipSuggestLoad] = useState(false); // Начальное значение - false
  const [userLocation, setUserLocation] = useState<{
    lon: number;
    lat: number;
  } | null>(null);

  // Store
  const {
    fromPoint,
    setFrom,
    setTo,
    fromLabel,
    toLabel,
    isSelectingOnMap,
    selectingFor,
  } = useRideStore();

  // Автофокус при монтировании
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  // Запрашиваем геолокацию для поиска
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lon: position.coords.longitude,
            lat: position.coords.latitude,
          });
        },
        (error) => {
          console.log("Геолокация для поиска недоступна:", error.message);
        }
      );
    }
  }, []);

  // Синхронизация поля ввода с store
  useEffect(() => {
    const currentLabel = kind === "from" ? fromLabel : toLabel;

    if (currentLabel && q !== currentLabel) {
      console.log(
        `🔍 AddressField ${kind}: обновляем q с '${q}' на '${currentLabel}'`
      );
      setQ(currentLabel);
      setSelectedValue(currentLabel);

      // Если обновление произошло из режима выбора на карте
      if (isSelectingOnMap) {
        setSkipSuggestLoad(true);
        setTimeout(() => setSkipSuggestLoad(false), 100);
      }

      // Если для поля "Откуда" пришло settlement
      if (kind === "from" && currentLabel) {
        const cityInfo = {
          title: currentLabel,
          region: "",
          city: currentLabel,
          point: undefined,
        };
        setSelectedCity(cityInfo);
        console.log(
          "🏘️ AddressField: установлен selectedCity из settlement:",
          cityInfo
        );
      }
    }
  }, [fromLabel, toLabel, kind, isSelectingOnMap]); // убрал q из зависимостей!

  // Устанавливаем флаг skipSuggestLoad при выходе из режима выбора на карте
  // Этот эффект НЕ нужен - он мешает показывать подсказки при обычном вводе

  // ref-точка: для "to" считаем от fromPoint; иначе — геолокация или Москва (мемоизировано)
  const refPoint = useMemo(
    () =>
      kind === "to" && fromPoint
        ? fromPoint
        : userLocation || { lon: 37.618423, lat: 55.751244 },
    [kind, fromPoint, userLocation]
  );

  // Подгрузка подсказок с debounce
  useEffect(() => {
    const id = setTimeout(async () => {
      // Не показываем подсказки если в режиме выбора на карте
      if (isSelectingOnMap && selectingFor === kind) {
        setList([]);
        setOpen(false);
        return;
      }

      if (!q.trim()) {
        setList([]);
        setOpen(false);
        return;
      }

      // Пропускаем подсказки если это финальный выбранный адрес
      if (q === selectedValue && q.trim() && !selectedCity && !selectedStreet) {
        setList([]);
        setOpen(false);
        return;
      }

      const items = await fetchSuggestions({
        kind,
        query: q,
        refPoint,
        fromPoint: fromPoint || undefined,
        selectedCity: selectedCity || undefined,
        selectedStreet: selectedStreet || undefined,
      });

      setList(items);
      setOpen(true);
    }, 300);

    return () => clearTimeout(id);
  }, [
    q,
    refPoint,
    kind,
    fromPoint,
    selectedCity,
    selectedStreet,
    isSelectingOnMap,
    selectedValue,
    selectingFor,
  ]);

  // Функция выбора элемента (мемоизирована)
  const choose = useCallback((item: AddressItem) => {
    // Если выбрали город (adm_div)
    if (item.type === "adm_div") {
      const cityInfo = {
        title: item.title,
        region: item.region || "",
        city: item.city || "",
        point: item.point,
      };
      setSelectedCity(cityInfo);
      setSelectedStreet(null);

      // Центрируем карту
      if (item.point) {
        (window as any).centerMap2GIS?.(item.point.lon, item.point.lat);
      }

      setQ(item.title + ", ");
      setSelectedValue("");
      return;
    }

    // Если выбрали улицу (street)
    if (item.type === "street") {
      const streetInfo = {
        title: item.title,
        city: item.city || "",
        point: item.point,
      };
      setSelectedStreet(streetInfo);

      // Центрируем карту
      if (item.point) {
        (window as any).centerMap2GIS?.(item.point.lon, item.point.lat);
      }

      const newText = selectedCity
        ? `${selectedCity.title}, ${item.title}, `
        : `${item.title}, `;

      setQ(newText);
      setSelectedValue("");
      return;
    }

    // Для конечных типов (дома, заведения, остановки)
    const isFinalType = ["building", "branch", "station", "attraction"].includes(
      item.type
    );

    if (isFinalType) {
      const shortAddress = formatShortAddress(item, selectedCity);

      console.log(
        `🎯 ${kind === "from" ? "setFrom" : "setTo"} вызывается для конечного адреса:`,
        {
          originalTitle: item.addr || item.title,
          shortAddress,
          point: item.point,
          type: item.type,
        }
      );

      if (kind === "from") setFrom(shortAddress, item.point);
      else setTo(shortAddress, item.point);

      setQ(shortAddress);
      setSelectedValue(shortAddress);
      setOpen(false);
      setList([]);
      setSelectedCity(null);
      setSelectedStreet(null);

      // Центрируем карту
      if (item.point) {
        (window as any).centerMap2GIS?.(item.point.lon, item.point.lat);
      }

      // Закрываем клавиатуру
      closeKeyboard(inputRef);
    } else {
      // Не конечный адрес - продолжаем поиск
      const title = item.addr || item.title;
      setQ(title ?? "");
      setSelectedValue("");

      if (item.point) {
        (window as any).centerMap2GIS?.(item.point.lon, item.point.lat);
      }
    }
  }, [kind, selectedCity, setFrom, setTo]);

  const clear = useCallback(() => {
    setQ("");
    setOpen(false);
    setList([]);
    setSelectedValue("");
    setSelectedCity(null);
    setSelectedStreet(null);
    (window as any).resetManualCenter2GIS?.();
  }, []);

  const handleInputChange = useCallback((value: string) => {
    setQ(value);
    // Сбрасываем selectedValue при ручном вводе
    setSelectedValue("");
  }, []);

  return {
    // State
    q,
    list,
    open,
    selectedCity,
    selectedStreet,
    inputRef,
    // Handlers
    handleInputChange,
    choose,
    clear,
    onFocus,
  };
}

