/**
 * Хук для управления картой 2GIS
 */

import { useRideStore } from "@entities/ride/store";
import { reverseGeocode } from "@shared/lib/dgis";
import { useEffect, useRef, useState } from "react";

import {
  centerMap,
  type CircleInstance,
  createOrUpdateCircle,
  createOrUpdateMarker,
  fitCircleToMap,
  getUserLocation,
  initMap,
  type MapInstance,
  type MarkerInstance,
} from "../api/map-helpers";

export type SelectedAddress = {
  title: string;
  city?: string;
  settlement?: string;
  full_address_name?: string;
  purpose_name?: string;
  point?: { lon: number; lat: number };
};

export function useMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapInstance | null>(null);
  const markerRef = useRef<MarkerInstance | null>(null);
  const circleRef = useRef<CircleInstance | null>(null);
  const locationRequestedRef = useRef(false);

  const {
    fromPoint,
    setFrom,
    isSelectingOnMap,
    selectingFor,
    stopSelectingOnMap,
    setTo,
    setSelectedCityForMap,
  } = useRideStore();

  const [userLocation, setUserLocation] = useState<{
    lon: number;
    lat: number;
    accuracy?: number;
  } | null>(null);
  const [geolocationError, setGeolocationError] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<SelectedAddress | null>(
    null
  );
  const [isMobile, setIsMobile] = useState(false);

  // Определяем мобильное устройство
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Инициализация карты
  useEffect(() => {
    if (!containerRef.current || mapRef.current || !window.mapgl) return;

    const defaultLocation = isMobile
      ? { lon: 86.4465781, lat: 54.4288593 }
      : { lon: 37.6176, lat: 55.7558 };

    let center: [number, number];
    if (fromPoint) {
      center = [fromPoint.lon, fromPoint.lat];
    } else if (userLocation) {
      center = [userLocation.lon, userLocation.lat];
    } else {
      center = [defaultLocation.lon, defaultLocation.lat];
    }

    mapRef.current = initMap(containerRef.current, center, 12);

    return () => {
      markerRef.current?.destroy?.();
      circleRef.current?.destroy?.();
      mapRef.current?.destroy?.();
    };
  }, []);

  // Обработка событий карты в режиме выбора
  useEffect(() => {
    if (!mapRef.current) return;

    let debounceTimer: NodeJS.Timeout;

    const handleMapMove = () => {
      clearTimeout(debounceTimer);
      if (isSelectingOnMap) {
        setSelectedAddress(null);
      }
    };

    const handleMapMoveEnd = () => {
      if (!isSelectingOnMap) return;

      clearTimeout(debounceTimer);

      debounceTimer = setTimeout(async () => {
        if (!mapRef.current) return;

        const [lon, lat] = mapRef.current.getCenter();

        try {
          const result = await reverseGeocode(lat, lon);
          if (result?.point) {
            const fullLabel = result.city
              ? `${result.title}, ${result.city}`
              : result.title;
            setSelectedAddress({
              title: fullLabel,
              city: result.city,
              settlement: result.settlement,
              full_address_name: result.full_address_name,
              purpose_name: result.purpose_name,
              point: result.point,
            });
          }
        } catch (error) {
          // Silent fail
        }
      }, 1500);
    };

    mapRef.current.on("move", handleMapMove);
    mapRef.current.on("moveend", handleMapMoveEnd);

    return () => {
      mapRef.current?.off("move", handleMapMove);
      mapRef.current?.off("moveend", handleMapMoveEnd);
      clearTimeout(debounceTimer);
    };
  }, [isSelectingOnMap]);

  // Автоматически запрашиваем геолокацию
  useEffect(() => {
    // Сбрасываем флаг при размонтировании для повторной загрузки
    locationRequestedRef.current = false;

    const timer = setTimeout(() => {
      if (
        mapRef.current &&
        !locationRequestedRef.current &&
        !isMobile &&
        !isSelectingOnMap
      ) {
        locationRequestedRef.current = true;
        
        getUserLocation(
          ({ lon, lat, accuracy }) => {
            const coords: [number, number] = [lon, lat];
            markerRef.current = createOrUpdateMarker(
              mapRef.current,
              markerRef.current,
              coords
            );
            circleRef.current = createOrUpdateCircle(
              mapRef.current,
              circleRef.current,
              coords,
              accuracy
            );
            fitCircleToMap(mapRef.current, lon, lat, accuracy);
            setUserLocation({ lon, lat, accuracy });
          },
          (error) => {
            // Сбрасываем флаг при ошибке для повторной попытки
            locationRequestedRef.current = false;
            setGeolocationError(true);
          }
        );
      }
    }, 1000); // Увеличил задержку до 1 секунды для стабильности

    return () => {
      clearTimeout(timer);
      locationRequestedRef.current = false;
    };
  }, [isMobile, isSelectingOnMap]);

  // Скрываем маркер и круг в режиме выбора
  useEffect(() => {
    if (isSelectingOnMap && markerRef.current && circleRef.current) {
      markerRef.current.destroy();
      markerRef.current = null;
      circleRef.current.destroy();
      circleRef.current = null;
    }
  }, [isSelectingOnMap]);

  // Экспортируем функции через window
  useEffect(() => {
    const handleCenter = (lon: number, lat: number) => {
      centerMap(mapRef.current, lon, lat);
    };

    const handleGetLocation = () => {
      getUserLocation(
        ({ lon, lat }) => {
          const coords: [number, number] = [lon, lat];
          markerRef.current = createOrUpdateMarker(
            mapRef.current,
            markerRef.current,
            coords
          );
        },
        () => {}
      );
    };

    (window as any).centerMap2GIS = handleCenter;
    (window as any).getUserLocation2GIS = handleGetLocation;

    return () => {
      delete (window as any).centerMap2GIS;
      delete (window as any).getUserLocation2GIS;
    };
  }, []);

  // Подтверждение адреса
  const confirmAddress = () => {
    if (!selectedAddress) return;

    console.log("✅ Пользователь подтвердил адрес");
    const addressToSave =
      selectedAddress.full_address_name || selectedAddress.title;
    console.log("📝 Адрес для поля ввода:", addressToSave);
    console.log("🏘️ Settlement:", selectedAddress.settlement);

    if (selectedAddress.settlement && selectingFor === "from") {
      setSelectedCityForMap(selectedAddress.settlement);
    }

    if (selectingFor === "from") {
      setFrom(addressToSave, selectedAddress.point);
    } else if (selectingFor === "to") {
      setTo(addressToSave, selectedAddress.point);
    }

    setSelectedAddress(null);
    stopSelectingOnMap();
  };

  const cancelAddress = () => {
    console.log("❌ Пользователь отменил выбор");
    setSelectedAddress(null);
  };

  return {
    // Refs
    containerRef,
    // State
    userLocation,
    selectedAddress,
    isMobile,
    isSelectingOnMap,
    selectingFor,
    // Actions
    confirmAddress,
    cancelAddress,
  };
}

