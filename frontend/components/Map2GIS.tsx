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
  const { fromPoint, setFrom, isSelectingOnMap, selectingFor, stopSelectingOnMap, setTo } = useRideStore();
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const circleRef = useRef<any>(null);
  const [userLocation, setUserLocation] = useState<{lon: number, lat: number, accuracy?: number} | null>(null);
  const [geolocationError, setGeolocationError] = useState(false);
  const locationRequestedRef = useRef(false);
  const [isMapMoving, setIsMapMoving] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<{title: string, city?: string, point?: {lon: number, lat: number}} | null>(null);
  const confirmMarkerRef = useRef<HTMLDivElement>(null);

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
    
    // Добавляем центральный красный маркер (HTML элемент, всегда в центре)
    const centerMarkerElement = document.createElement('div');
    centerMarkerElement.className = 'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20';
    centerMarkerElement.innerHTML = `
      <div class="relative">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" class="drop-shadow-lg">
          <path fill="#ef4444" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        </svg>
      </div>
    `;
    
    // Вставляем маркер в контейнер карты
    if (ref.current) {
      ref.current.appendChild(centerMarkerElement);
    }
    
    // Debounce для обратного геокодирования
    let debounceTimer: NodeJS.Timeout;
    const handleMapMoveEnd = () => {
      console.log("📍 moveend событие - карта остановилась");
      
      // Отменяем предыдущий таймер
      clearTimeout(debounceTimer);
      
      // Устанавливаем небольшой таймер для debounce (не 2 секунды!)
      debounceTimer = setTimeout(async () => {
        if (!mapRef.current) return;
        
        const [lon, lat] = mapRef.current.getCenter();
        
        console.log("🔍 Геокодируем центр карты после остановки:", { lon, lat });
        
        // Получаем адрес через обратное геокодирование
        try {
          const result = await reverseGeocode(lat, lon);
          if (result && result.point) {
            console.log("✅ Адрес получен:", result.title);
            console.log("🌍 Город из геокодирования:", result.city);
            
            // Если мы в режиме выбора на карте - сохраняем адрес для подтверждения
            if (isSelectingOnMap) {
              const fullLabel = result.city ? `${result.title}, ${result.city}` : result.title;
              console.log("🗺️ Режим выбора на карте - сохраняем адрес для подтверждения");
              setSelectedAddress({ title: fullLabel, city: result.city, point: result.point });
            } else {
              // В обычном режиме обновляем store напрямую
              console.log("📝 Обновляем адрес в store через setFrom");
              const fullLabel = result.city ? `${result.title}, ${result.city}` : result.title;
              setFrom(fullLabel, result.point);
            }
          }
        } catch (error) {
          console.debug("Reverse geocoding error:", error);
        }
      }, 500); // Короткий debounce 500ms
    };
    
    // Слушаем события карты
    mapRef.current.on('moveend', handleMapMoveEnd);
    
    // Первое геокодирование сразу после загрузки
    setTimeout(() => {
      handleMapMoveEnd();
    }, 500);
    
    return () => {
      markerRef.current?.destroy?.();
      circleRef.current?.destroy?.();
      centerMarkerElement.remove();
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
      
      {/* Маркер пользователя на карте - показываем только в режиме выбора на карте */}
      {isSelectingOnMap && (
        <>
          {/* Маркер пользователя (синий) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[calc(50%+24px)] z-20 pointer-events-none">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Внешний круг */}
              <circle cx="24" cy="24" r="22" fill="#1e90ff" fillOpacity="0.2"/>
              {/* Средний круг */}
              <circle cx="24" cy="24" r="16" fill="#1e90ff" fillOpacity="0.4"/>
              {/* Внутренний круг */}
              <circle cx="24" cy="24" r="10" fill="#1e90ff"/>
              {/* Иконка человека */}
              <path d="M24 14C24 14 24 12 24 12C23.4696 12 22.9609 12.2107 22.5858 12.5858C22.2107 12.9609 22 13.4696 22 14C22 14 22 16 22 16C22 17.1046 22.8954 18 24 18C25.1046 18 26 17.1046 26 16C26 16 26 14 26 14C26 13.4696 25.7893 12.9609 25.4142 12.5858C25.0391 12.2107 24.5304 12 24 12Z" fill="white"/>
              <path d="M19 28C19 25.7909 20.7909 24 23 24C25.2091 24 27 25.7909 27 28C27 28 27 32 19 32Z" fill="white"/>
            </svg>
          </div>
          
          {/* Подсказка подтверждения адреса */}
          {selectedAddress && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-white rounded-lg shadow-lg p-4 border-2 border-red-500 min-w-[300px]">
              <div className="text-sm font-semibold mb-2 text-gray-800">
                Это то место?
              </div>
              <div className="text-xs text-gray-600 mb-3">
                {selectedAddress.title}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    console.log("✅ Пользователь подтвердил адрес:", selectedAddress.title);
                    // Сохраняем адрес в store в зависимости от selectingFor
                    if (selectingFor === "from") {
                      setFrom(selectedAddress.title, selectedAddress.point);
                    } else if (selectingFor === "to") {
                      setTo(selectedAddress.title, selectedAddress.point);
                    }
                    // Сбрасываем состояние
                    setSelectedAddress(null);
                    stopSelectingOnMap();
                  }}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  Да
                </button>
                <button
                  onClick={() => {
                    console.log("❌ Пользователь отменил выбор");
                    setSelectedAddress(null);
                  }}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  Отмена
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}