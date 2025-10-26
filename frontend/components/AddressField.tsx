// AI:DOC-REF CONTEXT#components DECISIONS#address-field-2024-12-19 RULES#component-structure
"use client";
import { useEffect, useRef, useState } from "react";
import { useRideStore } from "@/store/useRideStore";
import { suggest, distanceMeters } from "@/lib/dgis";

type Props = { 
  kind: "from" | "to"; 
  label: string; 
  onFocus?: () => void;
  compact?: boolean;
  showMapButton?: boolean;
  autoFocus?: boolean;
};

export default function AddressField({ kind, label, onFocus, compact = false, showMapButton = false, autoFocus = false }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [list, setList] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState("");
  const [selectedCity, setSelectedCity] = useState<{title: string, region: string, city: string, point?: any} | null>(null);
  const [selectedStreet, setSelectedStreet] = useState<{title: string, city: string, point?: any} | null>(null);
  const [skipSuggestLoad, setSkipSuggestLoad] = useState(false);
  
  // Состояние для отслеживания touch-событий
  const [touchStart, setTouchStart] = useState<{x: number, y: number, time: number} | null>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Автофокус при монтировании
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);


  const { fromPoint, setFrom, setTo, fromLabel, toLabel, startSelectingOnMap, stopSelectingOnMap, isSelectingOnMap, selectingFor } = useRideStore();
  const [userLocation, setUserLocation] = useState<{lon: number, lat: number} | null>(null);

  // Запрашиваем геолокацию для поиска
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lon: position.coords.longitude,
            lat: position.coords.latitude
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
    console.log(`🔍 AddressField ${kind}: синхронизация с store`, { currentLabel, q });
    
    // Если в store есть адрес и он отличается от q - синхронизируем
      if (currentLabel && q !== currentLabel) {
        console.log(`🔍 AddressField ${kind}: обновляем q с '${q}' на '${currentLabel}'`);
        setQ(currentLabel);
        setSelectedValue(currentLabel);
        
        // Если обновление произошло из режима выбора на карте - устанавливаем флаг
        if (isSelectingOnMap) {
          setSkipSuggestLoad(true);
          // Сбрасываем флаг через небольшую задержку
          setTimeout(() => setSkipSuggestLoad(false), 100);
        }
      
      // Если для поля "Откуда" пришло settlement - инициализируем selectedCity
      if (kind === "from" && currentLabel) {
        const cityInfo = {
          title: currentLabel,
          region: "",
          city: currentLabel,
          point: undefined
        };
        setSelectedCity(cityInfo);
        console.log("🏘️ AddressField: установлен selectedCity из settlement:", cityInfo);
      }
    }
  }, [fromLabel, toLabel, kind, q]);
  
  // Устанавливаем флаг skipSuggestLoad при выходе из режима выбора на карте
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    // Когда isSelectingOnMap становится false - устанавливаем флаг на 500мс
    if (!isSelectingOnMap && skipSuggestLoad === false) {
      setSkipSuggestLoad(true);
      timeoutId = setTimeout(() => {
        setSkipSuggestLoad(false);
      }, 500);
    }
    
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isSelectingOnMap]);

  // Сброс состояний при смене адресов местами - УДАЛЕН
  // Эта логика мешала обновлению адреса при движении карты

  // ref-точка: для "to" считаем от fromPoint; иначе — геолокация или Москва
  const refPoint = kind === "to" && fromPoint
    ? fromPoint
    : userLocation || { lon: 37.618423, lat: 55.751244 };

  // подгрузка подсказок c простым debounce
  useEffect(() => {
    const id = setTimeout(async () => {
      // ВАЖНО: вообще не показываем подсказки если находятся в режиме выбора на карте
      if (isSelectingOnMap) { 
        setList([]); setOpen(false); return; 
      }
      
      // Если только что вышли из режима выбора на карте - не показываем подсказки еще 200мс
      if (skipSuggestLoad) {
        setList([]); setOpen(false); return;
      }
      
      if (!q.trim()) { setList([]); setOpen(false); return; }
      
      // Не показываем подсказки если текущий текст совпадает с выбранным значением (но только если не выбран город или улица)
      if (q === selectedValue && !selectedCity && !selectedStreet) { 
        setList([]); setOpen(false); return; 
      }
      
      try {
        // Используем оригинальный запрос без изменений
        const searchQuery = q;
        
        // Используем координаты выбранного города или улицы для приоритизации
        let searchRefPoint = refPoint;
        if (selectedStreet && selectedStreet.point) {
          // Если выбрана улица, используем её координаты
          searchRefPoint = selectedStreet.point;
        } else if (selectedCity && selectedCity.point) {
          // Если выбран город, используем его координаты
          searchRefPoint = selectedCity.point;
        }
        
        console.log("🔍 Запрашиваем подсказки для:", searchQuery);
        console.log("🔍 Точка отсчета:", searchRefPoint);
        const items = await suggest(searchQuery, searchRefPoint);
        console.log("🔍 Получены подсказки:", items);
        
        // Фильтруем подсказки: убираем уже выбранные город и улицу
        const filteredItems = items.filter((item: any) => {
          // Убираем выбранный город
          if (selectedCity && item.type === "adm_div" && item.title === selectedCity.title) {
            return false;
          }
          
          // Убираем выбранную улицу
          if (selectedStreet && item.type === "street" && item.title === selectedStreet.title) {
            return false;
          }
          
          return true;
        });

        // Сортируем подсказки по приоритету
        const sortedItems = filteredItems.sort((a: any, b: any) => {
          const priority = {
            "adm_div": 1,      // города и населенные пункты
            "street": 2,       // улицы
            "building": 3,     // дома
            "branch": 4,       // заведения
            "station": 5,      // остановки
            "attraction": 6    // достопримечательности
          };
          
          const aPriority = priority[a.type as keyof typeof priority] || 999;
          const bPriority = priority[b.type as keyof typeof priority] || 999;
          
          return aPriority - bPriority;
        });
        
        // для "to": добавим «по прямой»; для "from": не показываем расстояние
        const withDist = sortedItems.map((i: any) => {
          if (kind === "to" && fromPoint && i.point) {
            i._dist = distanceMeters(fromPoint.lon, fromPoint.lat, i.point.lon, i.point.lat);
          }
          return i;
        });
        setList(withDist);
        setOpen(true);
      } catch (error) {
        console.error("Suggest API error:", error);
        setList([]); 
        setOpen(false);
      }
    }, 300);
    return () => clearTimeout(id);
  }, [q, refPoint.lon, refPoint.lat, kind, fromPoint, selectedCity, selectedStreet, skipSuggestLoad, isSelectingOnMap, selectedValue]);

  // Функции для обработки touch-событий
  const handleTouchStart = (e: React.TouchEvent, index: number) => {
    const touch = e.touches[0];
    setTouchStart({
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    });
    setIsScrolling(false);
    setHoveredIndex(index);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;
    
    const touch = e.touches[0];
    const deltaX = Math.abs(touch.clientX - touchStart.x);
    const deltaY = Math.abs(touch.clientY - touchStart.y);
    
    // Если движение больше 10px, считаем это свайпом
    if (deltaX > 10 || deltaY > 10) {
      setIsScrolling(true);
      setHoveredIndex(null); // Сбрасываем hover при свайпе
    }
  };

  const handleTouchEnd = (e: React.TouchEvent, item: any) => {
    e.preventDefault();
    
    if (!touchStart) return;
    
    const touch = e.changedTouches[0];
    const deltaX = Math.abs(touch.clientX - touchStart.x);
    const deltaY = Math.abs(touch.clientY - touchStart.y);
    const deltaTime = Date.now() - touchStart.time;
    
    // Проверяем, что это был клик, а не свайп
    const isClick = deltaX < 10 && deltaY < 10 && deltaTime < 500 && !isScrolling;
    
    console.log("📱 Touch end:", { deltaX, deltaY, deltaTime, isScrolling, isClick });
    
    if (isClick) {
      choose(item);
    }
    
    setTouchStart(null);
    setIsScrolling(false);
    setHoveredIndex(null);
  };

  // Функция для закрытия клавиатуры и снятия фокуса на мобильных
  const closeKeyboardAndBlur = () => {
    console.log("📱 closeKeyboardAndBlur вызвана");
    // Небольшая задержка для завершения обработки клика
    setTimeout(() => {
      console.log("📱 Выполняем закрытие клавиатуры...");
      if (inputRef.current) {
        console.log("📱 inputRef.current найден, вызываем blur()");
        inputRef.current.blur();
        
        // Дополнительно для мобильных устройств
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
          console.log("📱 Мобильное устройство обнаружено, применяем дополнительные методы");
          // Принудительно скрываем клавиатуру на мобильных
          const activeElement = document.activeElement as HTMLElement;
          if (activeElement && typeof activeElement.blur === 'function') {
            console.log("📱 Снимаем фокус с активного элемента");
            activeElement.blur();
          }
          
          // Дополнительные методы для iOS Safari
          if (inputRef.current) {
            console.log("📱 Применяем readonly/disabled трюк для iOS");
            inputRef.current.setAttribute('readonly', 'readonly');
            inputRef.current.setAttribute('disabled', 'true');
            
            // Убираем атрибуты через небольшую задержку
            setTimeout(() => {
              if (inputRef.current) {
                console.log("📱 Убираем readonly/disabled атрибуты");
                inputRef.current.removeAttribute('readonly');
                inputRef.current.removeAttribute('disabled');
              }
            }, 100);
          }
          
          // Фокус на body для принудительного закрытия клавиатуры
          console.log("📱 Устанавливаем фокус на body");
          document.body.focus();
        } else {
          console.log("📱 Десктопное устройство, только blur()");
        }
      } else {
        console.log("📱 inputRef.current не найден");
      }
    }, 50);
  };

  // выбор элемента
  const choose = (it: any) => {
    // Если выбрали город (adm_div), фиксируем его и продолжаем поиск
    if (it.type === "adm_div") {
      const cityInfo = {
        title: it.title,
        region: it.region || "",
        city: it.city || "",
        point: it.point
      };
      setSelectedCity(cityInfo);
      setSelectedStreet(null); // Сбрасываем выбранную улицу
      
      // Центрируем карту на выбранном городе
      if (it.point) {
        (window as any).centerMap2GIS?.(it.point.lon, it.point.lat);
      }
      
      // Формируем текст для инпута: "Город, "
      const inputText = it.title + ", ";
      
      setQ(inputText);
      setSelectedValue(""); // Сбрасываем selectedValue чтобы подсказки продолжали работать
      
      // НЕ устанавливаем адрес в store для городов - это промежуточный выбор
      // НЕ закрываем подсказки, продолжаем поиск
      return;
    }
    
    // Если выбрали улицу (street), фиксируем её и продолжаем поиск
    if (it.type === "street") {
      const streetInfo = {
        title: it.title,
        city: it.city || "",
        point: it.point
      };
      setSelectedStreet(streetInfo);
      
      // Центрируем карту на выбранной улице
      if (it.point) {
        (window as any).centerMap2GIS?.(it.point.lon, it.point.lat);
      }
      
      // Формируем текст для инпута: заменяем частично введенный текст на полное название улицы
      let newText = "";
      
      if (selectedCity) {
        // Если есть выбранный город, добавляем улицу к нему
        newText = selectedCity.title + ", " + it.title + ", ";
      } else {
        // Если нет выбранного города, заменяем текущий текст на улицу
        newText = it.title + ", ";
      }
      
      setQ(newText);
      setSelectedValue(""); // Сбрасываем selectedValue чтобы подсказки продолжали работать
      
      // НЕ устанавливаем адрес в store для улиц - это промежуточный выбор
      // НЕ закрываем подсказки, продолжаем поиск
      return;
    }
    
    // Для конечных типов (дома, заведения, остановки) - закрываем подсказки
    const isFinalType = ["building", "branch", "station", "attraction"].includes(it.type);
    
    if (isFinalType) {
      // Это конечный адрес - закрываем подсказки
      const title = it.addr || it.title;
      
      // Формируем короткий адрес: город (без региона) + улица + дом
      let shortAddress = "";
      
      if (selectedCity) {
        // Если есть выбранный город, используем его короткое название
        shortAddress = selectedCity.title;
      } else if (it.city) {
        // Если нет выбранного города, но есть город в адресе
        shortAddress = it.city;
      }
      
      // Добавляем улицу и дом из текущего адреса
      if (it.addr) {
        // Извлекаем улицу и дом из полного адреса
        const addrParts = it.addr.split(",");
        let streetAndHouse = "";
        
        // Ищем улицу и дом в адресе
        for (let i = 0; i < addrParts.length; i++) {
          const part = addrParts[i].trim();
          // Пропускаем город (первая часть) и регион
          if (i === 0 || part.includes("область") || part.includes("край") || part.includes("республика")) {
            continue;
          }
          // Добавляем улицу и дом
          if (part && !streetAndHouse) {
            streetAndHouse = part;
          } else if (part && streetAndHouse) {
            streetAndHouse += ", " + part;
          }
        }
        
        if (streetAndHouse) {
          shortAddress = shortAddress ? `${shortAddress}, ${streetAndHouse}` : streetAndHouse;
        }
      } else {
        // Если нет полного адреса, используем заголовок
        shortAddress = shortAddress ? `${shortAddress}, ${it.title}` : it.title;
      }
      
      // Если все еще нет адреса, используем заголовок как fallback
      if (!shortAddress) {
        shortAddress = it.title;
      }
      
      console.log(`🎯 ${kind === "from" ? "setFrom" : "setTo"} вызывается для конечного адреса:`, { 
        originalTitle: title, 
        shortAddress, 
        point: it.point, 
        type: it.type 
      });
      
      if (kind === "from") setFrom(shortAddress, it.point);
      else setTo(shortAddress, it.point);
      setQ(shortAddress); 
      setSelectedValue(shortAddress);
      setOpen(false);
      setList([]);
      setSelectedCity(null); // Сбрасываем выбранный город
      setSelectedStreet(null); // Сбрасываем выбранную улицу
      
      // Центрируем карту на выбранном адресе
      if (it.point) {
        (window as any).centerMap2GIS?.(it.point.lon, it.point.lat);
      }
      
      // Закрываем клавиатуру и снимаем фокус на мобильных
      console.log("📱 Закрываем клавиатуру для конечного адреса:", it.type);
      closeKeyboardAndBlur();
    } else {
      // Это не конечный адрес - продолжаем поиск
      const title = it.addr || it.title;
      setQ(title ?? ""); 
      setSelectedValue(""); // Сбрасываем selectedValue чтобы подсказки продолжали работать
      
      // Центрируем карту на выбранном объекте
      if (it.point) {
        (window as any).centerMap2GIS?.(it.point.lon, it.point.lat);
      }
      
      // НЕ закрываем подсказки, продолжаем поиск
    }
  };

  const clear = () => {
    setQ("");
    setOpen(false);
    setList([]);
    setSelectedValue("");
    setSelectedCity(null);
    setSelectedStreet(null);
    
    // Сбрасываем флаг ручного центрирования при очистке поля
    (window as any).resetManualCenter2GIS?.();
  };

  return (
    <label className="grid gap-3 relative">
      <span className="text-base text-muted font-medium">{label}</span>
      <div className="relative">
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setSelectedValue(""); // Сбрасываем выбранное значение при ручном вводе
            // НЕ сбрасываем selectedCity и selectedStreet при ручном вводе
          }}
          onFocus={onFocus}
          placeholder={kind === "from" ? "Укажите адрес или место" : "Пункт назначения"}
          className={`w-full rounded-xl border border-line bg-[#0b1124] px-5 text-base outline-none focus:border-accent focus:ring-4 focus:ring-[rgba(63,225,255,.12)] ${
            compact ? "py-3" : "py-4"
          }`}
        />
        {/* кнопка очистки */}
        {q && (
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-md border border-line bg-[#0b1124] hover:bg-red-500/20"
            title="Очистить"
            onClick={clear}
          >
            ✕
          </button>
        )}
        {/* кнопка гео только у from */}
        {kind === "from" && !q && (
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-md border border-neon-cyan/30 bg-panel/80 hover:border-neon-cyan/50 transition-colors duration-300"
            title="Моё местоположение"
            onClick={() => {
              navigator.geolocation?.getCurrentPosition((pos) => {
                const pt = { lon: pos.coords.longitude, lat: pos.coords.latitude };
                const title = `Моё местоположение (${pt.lat.toFixed(5)}, ${pt.lon.toFixed(5)})`;
                setFrom(title, pt);
                setQ(title);
                setSelectedValue(title);
                setOpen(false);
                setList([]);
                
                // Центрируем карту на геолокации
                (window as any).centerMap2GIS?.(pt.lon, pt.lat);
              });
            }}
          >
            <span className="text-neon-cyan">📍</span>
          </button>
        )}
      </div>

      {/* список подсказок */}
      {open && !!list.length && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-xl border border-line bg-[#0b1124] shadow-card">
          {/* Кнопка "Указать на карте" */}
          {showMapButton && (
            <div className="p-2 border-b border-line/20">
              <button
                type="button"
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg border border-neon-cyan/30 bg-neon-cyan/10 text-neon-cyan hover:bg-neon-cyan/20 transition-colors duration-300"
                onClick={() => {
                  console.log("🗺️ Выбор на карте для", kind);
                  startSelectingOnMap(kind);
                  setOpen(false); // Закрываем список подсказок
                }}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-base font-medium">Указать на карте</span>
              </button>
            </div>
          )}
          
          <ul className="max-h-80 overflow-auto p-2">
          {list.map((it, idx) => (
            <li key={idx}
                className={`flex items-start gap-3 rounded-lg p-2 cursor-pointer select-none ${
                  hoveredIndex === idx ? 'bg-white/5' : 'hover:bg-white/5'
                }`}
                style={{ 
                  WebkitUserSelect: 'none',
                  WebkitTouchCallout: 'none',
                  touchAction: 'manipulation'
                }}
                onClick={() => {
                  // На десктопе всегда срабатывает onClick
                  if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
                    choose(it);
                  }
                }}
                onTouchStart={(e) => handleTouchStart(e, idx)}
                onTouchMove={handleTouchMove}
                onTouchEnd={(e) => handleTouchEnd(e, it)}>
              <div className="flex-shrink-0 grid h-7 w-7 place-items-center rounded-md bg-[linear-gradient(135deg,rgba(63,225,255,.16),rgba(124,92,255,.16))]">
                <span>{
                  it.type === "adm_div" ? "🏙️" :      // города и населенные пункты
                  it.type === "branch" ? "🏬" :       // заведения
                  it.type === "rubric" ? "🏢" :       // категории заведений
                  it.type === "object" ? "🏢" :       // общие объекты
                  it.type === "street" ? "🛣️" :       // улицы
                  it.type === "building" ? "🏠" :     // конечные точки улиц (дома)
                  it.type === "station" ? "🚌" :      // остановки
                  it.type === "attraction" ? "🎯" :   // достопримечательности
                  "📍"                                // остальное
                }</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold leading-tight text-base">{it.title}</div>
                     <div className="mt-1 text-sm text-muted">
                       <div className="break-words">
                         {/* Если выбран город, показываем только выбранный город */}
                         {selectedCity ? (
                           <span>{selectedCity.title}</span>
                         ) : selectedStreet ? (
                           /* Если выбрана улица, показываем город/населенный пункт к которому относится улица */
                           <span>{selectedStreet.city}</span>
                         ) : (
                           /* Если город не выбран, показываем полное название адреса */
                           <>
                             {/* Для городов и населенных пунктов показываем полное название */}
                             {it.type === "adm_div" ? (
                               <span>{it.addr}</span>
                             ) : (
                               /* Для улиц, заведений, домов, остановок показываем полный адрес (с областью) */
                               <span>
                                 {it.addr || it.city || "Адрес"}
                                 {/* Добавляем область для всех типов кроме городов */}
                                 {it.region && it.type !== "adm_div" && (
                                   <span className="text-muted/80">, {it.region}</span>
                                 )}
                               </span>
                             )}
                             {/* Регион для городов */}
                             {it.region && it.type === "adm_div" && it.region !== it.title && (
                               <span className="text-muted/80"> {it.region}</span>
                             )}
                           </>
                         )}
                    {kind === "to" && fromPoint && Number.isFinite(it._dist) && (
                      <span className="text-muted/80"> по прямой {it._dist < 950 ? `${Math.round(it._dist)} м` : `${(it._dist / 1000).toFixed(it._dist / 1000 < 10 ? 1 : 0)} км`}</span>
                    )}
                  </div>
                </div>
              </div>
              {/* Красивый бейдж с типом - справа, выровнен по центру */}
              <div className="flex-shrink-0 flex items-center">
                <span className="inline-block px-3 py-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30 whitespace-nowrap">
                  {it.type === "adm_div" ? "Город" :
                   it.type === "branch" ? "Заведение" :
                   it.type === "rubric" ? "Категория" :
                   it.type === "object" ? "Объект" :
                   it.type === "street" ? "Улица" :
                   it.type === "building" ? "Дом" :
                   it.type === "station" ? "Остановка" :
                   it.type === "attraction" ? "Достопримечательность" :
                   it.type}
                </span>
              </div>
            </li>
          ))}
          </ul>
        </div>
      )}
    </label>
  );
}