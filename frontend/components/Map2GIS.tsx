// AI:DOC-REF CONTEXT#components CONTEXT#integrations DECISIONS#2gis-maps-2024-12-19 RULES#component-structure
"use client";
import { useEffect, useRef, useState } from "react";
import { useRideStore } from "@/store/useRideStore";

// Типизация для 2GIS MapGL
declare global {
  interface Window {
    mapgl: any;
  }
}

/** Простая карта 2GIS - точно как в рабочем проекте */
export default function Map2GIS() {
  const ref = useRef<HTMLDivElement>(null);
  const { fromPoint } = useRideStore();
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const circleRef = useRef<any>(null);
  const [userLocation, setUserLocation] = useState<{lon: number, lat: number} | null>(null);
  const [geolocationError, setGeolocationError] = useState(false);
  const locationRequestedRef = useRef(false);

  // Определяем мобильное устройство (избегаем hydration ошибок)
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Функция центрирования карты
  const centerMap = (lon: number, lat: number) => {
    if (mapRef.current) {
      mapRef.current.setCenter([lon, lat]);
    }
  };

  // Функция получения геолокации с маркером и кругом
  const getUserLocation = () => {
    if (!mapRef.current) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.longitude, pos.coords.latitude];
        
        // Маркер (переиспользуем один инстанс)
        if (!markerRef.current) {
          markerRef.current = new window.mapgl.Marker(mapRef.current, { coordinates: coords });
        } else {
          markerRef.current.setCoordinates(coords);
        }

        // Круг точности
        if (window.mapgl?.Circle) {
          const r = Math.max(5, Math.floor(pos.coords.accuracy || 0));
          if (!circleRef.current) {
            circleRef.current = new window.mapgl.Circle(mapRef.current, {
              coordinates: coords,
              radius: r,
              fillColor: '#1e90ff33',
              strokeColor: '#1e90ff',
              strokeWidth: 2,
            });
          } else {
            circleRef.current.setCoordinates(coords);
            circleRef.current.setRadius(r);
          }
        }

        mapRef.current.setCenter(coords);
        if (mapRef.current.getZoom() < 16) mapRef.current.setZoom(16);
        
        setUserLocation({ lon: coords[0], lat: coords[1] });
      },
      (error) => {
        console.debug("Geolocation error:", error);
        setGeolocationError(true);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  };

  // Инициализация карты
  useEffect(() => {
    if (!ref.current || mapRef.current || !window.mapgl) return;
    
    // Для мобильных устройств используем координаты Кемерово по умолчанию
    const defaultLocation = isMobile ? { lon: 86.4465781, lat: 54.4288593 } : { lon: 37.6176, lat: 55.7558 };
    
    let center;
    if (fromPoint) {
      center = [fromPoint.lon, fromPoint.lat];
    } else if (userLocation) {
      center = [userLocation.lon, userLocation.lat];
    } else {
      center = [defaultLocation.lon, defaultLocation.lat];
    }
    
    mapRef.current = new window.mapgl.Map(ref.current, {
      key: '3ef57fe4-30c0-4d90-9380-7b05a7a2422c',
      center: center,
      zoom: 12,
    });
    
    return () => {
      markerRef.current?.destroy?.();
      circleRef.current?.destroy?.();
      mapRef.current?.destroy?.();
    };
  }, []);

  // Автоматически запрашиваем геолокацию после создания карты
  useEffect(() => {
    // Ждем немного, чтобы карта успела инициализироваться
    const timer = setTimeout(() => {
      if (mapRef.current && !locationRequestedRef.current && !isMobile) {
        locationRequestedRef.current = true;
        getUserLocation();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isMobile]);

  // Экспортируем функции через window
  useEffect(() => {
    (window as any).centerMap2GIS = centerMap;
    (window as any).getUserLocation2GIS = getUserLocation;
    return () => {
      delete (window as any).centerMap2GIS;
      delete (window as any).getUserLocation2GIS;
    };
  }, []);

  return (
    <div ref={ref} className="h-full w-full bg-gray-200 relative">
      {/* Fallback текст скрыт - карта загружается без сообщений */}
    </div>
  );
}