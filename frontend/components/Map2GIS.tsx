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
  const [userLocation, setUserLocation] = useState<{lon: number, lat: number, accuracy?: number} | null>(null);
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

  // Функция установки границ карты для видимости круга погрешности
  // Использует преобразование радиуса из метров в градусы и fitToBoundingBox
  const fitCircleToMap = (lon: number, lat: number, radiusMeters: number) => {
    if (!mapRef.current) return;

    // Радиус Земли в метрах
    const earthRadius = 6371000;
    
    // Преобразование радиуса из метров в градусы
    const latDiff = (radiusMeters / earthRadius) * (180 / Math.PI);
    const lngDiff = latDiff / Math.cos(lat * (Math.PI / 180));
    
    // Определение границ для круга с запасом (padding)
    const padding = 1.2; // 20% запас для красоты
    const bounds = [
      [lon - lngDiff * padding, lat - latDiff * padding], // Юго-запад
      [lon + lngDiff * padding, lat + latDiff * padding]  // Северо-восток
    ];

    // Устанавливаем границы карты
    try {
      // Используем fitToBoundingBox если доступен в 2GIS MapGL
      if (mapRef.current.fitToBoundingBox) {
        mapRef.current.fitToBoundingBox(bounds);
      } else {
        // Fallback: используем setBounds или рассчитываем зум вручную
        mapRef.current.setBounds(bounds);
      }
    } catch (error) {
      console.debug("Error setting bounds:", error);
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

        // Устанавливаем карту так, чтобы круг погрешности был виден полностью
        fitCircleToMap(coords[0], coords[1], pos.coords.accuracy);
        
        setUserLocation({ 
          lon: coords[0], 
          lat: coords[1], 
          accuracy: pos.coords.accuracy 
        });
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
      {/* Информация о радиусе погрешности */}
      {userLocation?.accuracy && (
        <div className="absolute top-4 left-4 z-10 bg-white rounded-lg shadow-lg px-3 py-2 text-sm">
          <div className="font-semibold">Радиус погрешности:</div>
          <div>{Math.floor(userLocation.accuracy)} м</div>
        </div>
      )}
    </div>
  );
}