// AI:DOC-REF CONTEXT#components CONTEXT#integrations DECISIONS#2gis-maps-2024-12-19 RULES#component-structure
"use client";
import { useEffect, useRef, useState } from "react";
import { useRideStore } from "@/store/useRideStore";
import { reverseGeocode } from "@/lib/dgis";

// Типизация для 2GIS MapGL
declare global {
  interface Window {
    mapgl: any;
  }
}

/** Простая карта 2GIS - точно как в рабочем проекте */
export default function Map2GIS() {
  const ref = useRef<HTMLDivElement>(null);
  const { fromPoint, setFrom } = useRideStore();
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const circleRef = useRef<any>(null);
  const centerMarkerRef = useRef<any>(null);
  const [userLocation, setUserLocation] = useState<{lon: number, lat: number, accuracy?: number} | null>(null);
  const [geolocationError, setGeolocationError] = useState(false);
  const locationRequestedRef = useRef(false);
  const [isMapMoving, setIsMapMoving] = useState(false);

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

  // Функция установки центра и зума для видимости круга погрешности
  const fitCircleToMap = (lon: number, lat: number, radiusMeters: number) => {
    if (!mapRef.current) return;

    // Устанавливаем центр карты на локацию пользователя
    mapRef.current.setCenter([lon, lat]);
    
    // Рассчитываем оптимальный зум на основе радиуса
    // Чем больше радиус, тем меньший зум нужен
    let zoom: number;
    if (radiusMeters <= 20) {
      zoom = 18;
    } else if (radiusMeters < 50) {
      zoom = 17;
    } else if (radiusMeters < 100) {
      zoom = 16;
    } else if (radiusMeters < 250) {
      zoom = 15;
    } else if (radiusMeters < 500) {
      zoom = 14;
    } else if (radiusMeters < 1000) {
      zoom = 13;
    } else if (radiusMeters < 2000) {
      zoom = 12;
    } else if (radiusMeters < 5000) {
      zoom = 11;
    } else if (radiusMeters < 10000) {
      zoom = 10;
    } else if (radiusMeters < 20000) {
      zoom = 9;
    } else if (radiusMeters < 50000) {
      zoom = 8;
    } else if (radiusMeters < 100000) {
      zoom = 9;
    } else if (radiusMeters < 200000) {
      zoom = 8;
    } else {
      zoom = 7;
    }
    
    // Устанавливаем зум
    mapRef.current.setZoom(zoom);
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
    
    // Добавляем центральный красный маркер для обратного геокодирования
    const updateCenterMarker = () => {
      if (!mapRef.current) return;
      
      const [lon, lat] = mapRef.current.getCenter();
      
      // Создаем или обновляем красный центральный маркер
      if (!centerMarkerRef.current) {
        centerMarkerRef.current = new window.mapgl.Marker(mapRef.current, { 
          coordinates: [lon, lat],
          icon: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="8" fill="#ef4444" stroke="#fff" stroke-width="2"/></svg>`
        });
      } else {
        centerMarkerRef.current.setCoordinates([lon, lat]);
      }
    };
    
    // Debounce для обратного геокодирования - ждем 2 секунды после остановки
    let debounceTimer: NodeJS.Timeout;
    const handleMapMoveEnd = () => {
      // Обновляем позицию маркера сразу
      updateCenterMarker();
      
      // Отменяем предыдущий таймер
      clearTimeout(debounceTimer);
      
      // Устанавливаем новый таймер на 2 секунды для геокодирования
      debounceTimer = setTimeout(async () => {
        if (!mapRef.current) return;
        
        const [lon, lat] = mapRef.current.getCenter();
        
        // Получаем адрес через обратное геокодирование
        try {
          const result = await reverseGeocode(lat, lon);
          if (result && result.point) {
            // Обновляем адрес в store
            setFrom(result.title, result.point);
          }
        } catch (error) {
          console.debug("Reverse geocoding error:", error);
        }
      }, 2000); // 2 секунды
    };
    
    // Слушаем события карты
    mapRef.current.on('moveend', handleMapMoveEnd);
    
    // Инициализируем центральный маркер
    updateCenterMarker();
    
    // Первое геокодирование через 2 секунды
    setTimeout(async () => {
      if (!mapRef.current) return;
      
      const [lon, lat] = mapRef.current.getCenter();
      
      try {
        const result = await reverseGeocode(lat, lon);
        if (result && result.point) {
          setFrom(result.title, result.point);
        }
      } catch (error) {
        console.debug("Reverse geocoding error:", error);
      }
    }, 2000);
    
    return () => {
      markerRef.current?.destroy?.();
      circleRef.current?.destroy?.();
      centerMarkerRef.current?.destroy?.();
      mapRef.current?.destroy?.();
      clearTimeout(debounceTimer);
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