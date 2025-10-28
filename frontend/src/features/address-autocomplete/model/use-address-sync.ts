/**
 * Хук для синхронизации поля ввода с store
 */

import { useRideStore } from "@entities/ride/store";
import { useCallback, useEffect, useState } from "react";

import { formatShortAddress } from "../lib/address-formatter";
import type { AddressItem, CityInfo, StreetInfo } from "./types";

interface UseAddressSyncConfig {
  kind: "from" | "to";
  isSelectingOnMap: boolean;
}

export function useAddressSync(config: UseAddressSyncConfig) {
  const { kind, isSelectingOnMap } = config;

  const [q, setQ] = useState("");
  const [selectedValue, setSelectedValue] = useState("");
  const [selectedCity, setSelectedCity] = useState<CityInfo | null>(null);
  const [selectedStreet, setSelectedStreet] = useState<StreetInfo | null>(null);

  const { setFrom, setTo, fromLabel, toLabel } = useRideStore();

  // Синхронизация поля ввода с store
  useEffect(() => {
    const currentLabel = kind === "from" ? fromLabel : toLabel;

    if (currentLabel && q !== currentLabel) {
      console.log(
        `🔍 AddressField ${kind}: обновляем q с '${q}' на '${currentLabel}'`
      );
      setQ(currentLabel);
      setSelectedValue(currentLabel);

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
  }, [fromLabel, toLabel, kind, q]);

  const handleInputChange = useCallback((value: string) => {
    setQ(value);
    setSelectedValue(""); // Сбрасываем selectedValue при ручном вводе
  }, []);

  const choose = useCallback(
    (item: AddressItem) => {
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
        setSelectedCity(null);
        setSelectedStreet(null);

        // Центрируем карту
        if (item.point) {
          (window as any).centerMap2GIS?.(item.point.lon, item.point.lat);
        }

        // Закрываем клавиатуру
        try {
          // Пытаемся закрыть через глобальный inputRef, если доступен
          const active = (document.activeElement as HTMLInputElement) || null;
          if (active && typeof active.blur === "function") {
            active.blur();
          }
        } catch {
          // Игнорируем ошибки закрытия клавиатуры
        }
      } else {
        // Не конечный адрес - продолжаем поиск
        const title = item.addr || item.title;
        setQ(title ?? "");
        setSelectedValue("");

        if (item.point) {
          (window as any).centerMap2GIS?.(item.point.lon, item.point.lat);
        }
      }
    },
    [kind, selectedCity, setFrom, setTo]
  );

  const clear = useCallback(() => {
    setQ("");
    setSelectedValue("");
    setSelectedCity(null);
    setSelectedStreet(null);
    (window as any).resetManualCenter2GIS?.();
    
    if (kind === "from") {
      setFrom("", undefined);
    } else {
      setTo("", undefined);
    }
  }, [kind, setFrom, setTo]);

  return {
    query: q,
    selectedValue,
    selectedCity,
    selectedStreet,
    handleInputChange,
    choose,
    clear,
  };
}
