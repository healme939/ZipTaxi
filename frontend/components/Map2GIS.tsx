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
  const { fromPoint, setFrom, isSelectingOnMap, selectingFor, stopSelectingOnMap, setTo, setSelectedCityForMap } = useRideStore();
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const circleRef = useRef<any>(null);
  const [userLocation, setUserLocation] = useState<{lon: number, lat: number, accuracy?: number} | null>(null);
  const [geolocationError, setGeolocationError] = useState(false);
  const locationRequestedRef = useRef(false);
  const [isMapMoving, setIsMapMoving] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<{title: string, city?: string, settlement?: string, full_address_name?: string, purpose_name?: string, point?: {lon: number, lat: number}} | null>(null);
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

  // Инициализация карты (только один раз)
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
  }, []); // Инициализация только один раз
  
  // Обработка событий карты в режиме выбора
  useEffect(() => {
    if (!mapRef.current) return;
    
    let debounceTimer: NodeJS.Timeout;
    
    // При начале движения карты скрываем подсказку и отменяем таймер
    const handleMapMove = () => {
      // Отменяем предыдущий таймер при каждом движении
      clearTimeout(debounceTimer);
      
      if (isSelectingOnMap && selectedAddress) {
        console.log("🗺️ Карта начала движение - скрываем подсказку");
        setSelectedAddress(null);
      }
    };
    
    const handleMapMoveEnd = () => {
      console.log("📍 moveend событие - карта остановилась");
      
      // Геокодирование только в режиме выбора на карте
      if (!isSelectingOnMap) {
        console.log("🚫 Карта не в режиме выбора - пропускаем геокодирование");
        return;
      }
      
      // Отменяем предыдущий таймер
      clearTimeout(debounceTimer);
      
      // Устанавливаем небольшой таймер для debounce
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
            
            // Сохраняем адрес для подтверждения с full_address_name и purpose_name
            const fullLabel = result.city ? `${result.title}, ${result.city}` : result.title;
            console.log("🗺️ Режим выбора на карте - сохраняем адрес для подтверждения");
            setSelectedAddress({ 
              title: fullLabel, 
              city: result.city,
              settlement: result.settlement,
              full_address_name: result.full_address_name,
              purpose_name: result.purpose_name,
              point: result.point 
            });
          }
        } catch (error) {
          console.debug("Reverse geocoding error:", error);
        }
      }, 1500); // Debounce 1.5 секунды
    };
    
    // Слушаем события карты
    mapRef.current.on('move', handleMapMove);
    mapRef.current.on('moveend', handleMapMoveEnd);
    
    return () => {
      mapRef.current?.off('move', handleMapMove);
      mapRef.current?.off('moveend', handleMapMoveEnd);
      clearTimeout(debounceTimer);
    };
  }, [isSelectingOnMap, selectedAddress]); // Этот эффект перезапускается при изменении режима

  // Автоматически запрашиваем геолокацию после создания карты
  useEffect(() => {
    // Ждем немного, чтобы карта успела инициализироваться
    const timer = setTimeout(() => {
      if (mapRef.current && !locationRequestedRef.current && !isMobile && !isSelectingOnMap) {
        locationRequestedRef.current = true;
        getUserLocation();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isMobile, isSelectingOnMap]);

  // Скрываем/показываем маркер и круг в зависимости от режима выбора
  useEffect(() => {
    if (!markerRef.current || !circleRef.current) return;
    
    if (isSelectingOnMap) {
      // Скрываем в режиме выбора
      markerRef.current.destroy();
      markerRef.current = null;
      circleRef.current.destroy();
      circleRef.current = null;
    }
  }, [isSelectingOnMap]);
  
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
      
      {/* Красный pin-маркер для выбора адреса - показываем только в режиме выбора на карте */}
      {isSelectingOnMap && (
        <>
          {/* Красный pin-маркер - острие маркера указывает на центр карты */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 z-20 pointer-events-none" style={{ marginTop: '-28px' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" className="drop-shadow-lg">
              <path fill="#ef4444" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
          </div>
          
          {/* Подсказка подтверждения адреса - позиционируем ближе к маркеру */}
          {selectedAddress && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[calc(100%+60px)] z-30 bg-white rounded-xl shadow-2xl p-3 border border-gray-200 w-[280px]">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold mb-1 text-gray-800">
                    Это то место?
                  </div>
                  <div className="text-xs text-gray-600 truncate">
                    {selectedAddress.purpose_name || selectedAddress.title}
                  </div>
                  {selectedAddress.full_address_name && (
                    <div className="text-xs text-gray-500 truncate mt-1">
                      {selectedAddress.full_address_name}
                    </div>
                  )}
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => {
                        console.log("✅ Пользователь подтвердил адрес");
                        
                        // В поле ввода сохраняем full_address_name
                        const addressToSave = selectedAddress.full_address_name || selectedAddress.title;
                        console.log("📝 Адрес для поля ввода:", addressToSave);
                        console.log("🏘️ Settlement:", selectedAddress.settlement);
                        
                        // Устанавливаем settlement в fromLabel для инициализации selectedCity в AddressField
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
                      }}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white text-sm font-medium py-1.5 px-3 rounded-lg transition-colors"
                    >
                      Да
                    </button>
                    <button
                      onClick={() => {
                        console.log("❌ Пользователь отменил выбор");
                        setSelectedAddress(null);
                      }}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium py-1.5 px-3 rounded-lg transition-colors"
                    >
                      Нет
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}