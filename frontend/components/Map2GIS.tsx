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

  // Функция получения геолокации с максимальной точностью
  const getUserLocation = () => {
    console.log("🔍 getUserLocation вызвана");
    console.log("🔍 navigator.geolocation:", !!navigator.geolocation);
    console.log("🔍 location.protocol:", typeof window !== 'undefined' ? location.protocol : 'server');
    console.log("🔍 location.hostname:", typeof window !== 'undefined' ? location.hostname : 'server');
    
    if (!navigator.geolocation) {
      console.log("❌ Геолокация не поддерживается браузером");
      return;
    }

    // Проверяем HTTPS
    if (typeof window !== 'undefined' && location.protocol !== 'https:' && location.hostname !== 'localhost') {
      console.log("❌ Геолокация работает только по HTTPS (кроме localhost)");
      return;
    }

    console.log("📍 Запрашиваем GPS-геолокацию с максимальной точностью...");
    console.log("📍 Вызываем navigator.geolocation.getCurrentPosition...");
    
    // Сначала пробуем getCurrentPosition с максимальными настройками
    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log("✅ Позиция получена:", position);
        console.log("✅ Точность:", position.coords.accuracy, "метров");
        console.log("✅ Высота:", position.coords.altitude);
        console.log("✅ Скорость:", position.coords.speed);
        console.log("✅ Источник геолокации:", position.coords.accuracy < 10 ? "🛰️ GPS (высокая точность)" : 
                   position.coords.accuracy < 100 ? "📡 Сеть + WiFi" : "🌐 Только сеть");
        
        const coords = {
          lon: position.coords.longitude,
          lat: position.coords.latitude
        };
        console.log("✅ Геолокация получена:", coords);
        setUserLocation(coords);
        
        // Центрируем карту на геолокации пользователя
        if (mapRef.current) {
          centerMap(coords.lon, coords.lat);
        }
      },
      (error) => {
        console.log("❌ Ошибка получения геолокации:", error);
        console.log("❌ Код ошибки:", error.code);
        console.log("❌ Сообщение:", error.message);
        
        // Если getCurrentPosition не сработал, пробуем watchPosition для GPS
        if (error.code === error.TIMEOUT || error.code === error.POSITION_UNAVAILABLE) {
          console.log("🔄 Пробуем watchPosition для получения GPS...");
          const watchId = navigator.geolocation.watchPosition(
            (position) => {
              console.log("🛰️ GPS-позиция получена через watchPosition:", position);
              console.log("🛰️ Точность GPS:", position.coords.accuracy, "метров");
              
              if (position.coords.accuracy < 50) { // Принимаем только точные координаты
                const coords = {
                  lon: position.coords.longitude,
                  lat: position.coords.latitude
                };
                console.log("✅ GPS-геолокация получена:", coords);
                setUserLocation(coords);
                
                // Центрируем карту на GPS-координатах
                if (mapRef.current) {
                  centerMap(coords.lon, coords.lat);
                }
                
                // Останавливаем отслеживание
                navigator.geolocation.clearWatch(watchId);
              }
            },
            (watchError) => {
              console.log("❌ Ошибка watchPosition:", watchError);
              navigator.geolocation.clearWatch(watchId);
              setGeolocationError(true);
            },
            {
              enableHighAccuracy: true,
              timeout: 45000, // 45 секунд для GPS
              maximumAge: 0
            }
          );
          
          // Останавливаем watchPosition через 45 секунд
          setTimeout(() => {
            navigator.geolocation.clearWatch(watchId);
            if (!userLocation) {
              setGeolocationError(true);
            }
          }, 45000);
        } else {
          setGeolocationError(true);
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 30000, // Увеличиваем timeout до 30 секунд для GPS
        maximumAge: 0, // Не используем кэшированные данные
        // Дополнительные опции для максимальной точности GPS
        ...(navigator.geolocation && navigator.geolocation.getCurrentPosition.length > 1 ? {
          // Если браузер поддерживает дополнительные опции
        } : {})
      }
    );
  };

  // Автоматически запрашиваем геолокацию при загрузке страницы (только для десктопа)
  useEffect(() => {
    console.log("🔍 Проверка геолокации:", { 
      locationRequested: locationRequestedRef.current, 
      userLocation,
      navigator: !!navigator.geolocation,
      protocol: location.protocol,
      hostname: location.hostname,
      isMobile
    });
    
    // Для мобильных устройств не запрашиваем геолокацию автоматически
    if (!locationRequestedRef.current && !isMobile) {
      console.log("📍 Запрашиваем геолокацию (только для десктопа)...");
      locationRequestedRef.current = true;
      getUserLocation();
    } else if (isMobile) {
      console.log("📱 Мобильное устройство - используем координаты Кемерово по умолчанию");
    }
  }, [isMobile]); // Запускаем при изменении isMobile

  // Экспортируем функции через window
  useEffect(() => {
    (window as any).centerMap2GIS = centerMap;
    return () => {
      delete (window as any).centerMap2GIS;
    };
  }, []);

  // Инициализация карты - ждем геолокацию или fromPoint
  useEffect(() => {
    console.log("🔍 Проверка создания карты:", { 
      userLocation, 
      fromPoint, 
      mapRef: !!mapRef.current,
      windowMapgl: typeof window.mapgl,
      ref: !!ref.current,
      isMobile
    });
    
    // Для мобильных устройств используем координаты Кемерово по умолчанию
    const defaultLocation = isMobile ? { lon: 86.4465781, lat: 54.4288593 } : null;
    
    // Создаем карту если есть геолокация, fromPoint или это мобильное устройство
    if ((userLocation || fromPoint || defaultLocation) && typeof window.mapgl !== 'undefined' && ref.current && !mapRef.current) {
      console.log("🗺️ Создаем карту 2GIS...");
      
      try {
        let center;
        if (fromPoint) {
          center = [fromPoint.lon, fromPoint.lat];
          console.log("📍 Используем fromPoint:", center);
        } else if (userLocation) {
          center = [userLocation.lon, userLocation.lat];
          console.log("📍 Используем userLocation:", center);
        } else if (defaultLocation) {
          center = [defaultLocation.lon, defaultLocation.lat];
          console.log("📍 Используем defaultLocation (Кемерово):", center);
        }
        
        mapRef.current = new window.mapgl.Map(ref.current, {
          center: center,
          zoom: 18,
          key: '3ef57fe4-30c0-4d90-9380-7b05a7a2422c'
        });
        
        console.log("✅ Карта 2GIS создана!");
      } catch (error) {
        console.error("❌ Ошибка создания карты:", error);
      }
    }
  }, [userLocation, fromPoint, isMobile]);

  // Отдельный эффект для центрирования карты при изменении геолокации
  useEffect(() => {
    if (mapRef.current && userLocation && !fromPoint) {
      console.log("📍 Центрируем карту на геолокации пользователя:", userLocation);
      centerMap(userLocation.lon, userLocation.lat);
    }
  }, [userLocation, fromPoint]);

  return (
    <div ref={ref} className="h-full w-full bg-gray-200 relative">
      {/* Fallback текст скрыт - карта загружается без сообщений */}
    </div>
  );
}