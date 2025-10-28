// AI:DOC-REF CONTEXT#components DECISIONS#address-field-2024-12-19 RULES#component-structure
"use client";
import { useRideStore } from "@entities/ride/store";

import { useTouchHandlers } from "../lib/touch-handlers";
import { useAddressField } from "../model/use-address-field";

type Props = {
  kind: "from" | "to";
  label: string;
  onFocus?: () => void;
  compact?: boolean;
  showMapButton?: boolean;
  autoFocus?: boolean;
};

export default function AddressField({
  kind,
  label,
  onFocus,
  compact = false,
  showMapButton = false,
  autoFocus = false,
}: Props) {
  const { q, list, open, selectedCity, selectedStreet, inputRef, handleInputChange, choose, clear } =
    useAddressField({ kind, onFocus, autoFocus });

  const { startSelectingOnMap, setFrom } = useRideStore();

  const { handleTouchStart, handleTouchMove, handleTouchEnd, hoveredIndex } =
    useTouchHandlers(choose);

  const getIcon = (type: string) => {
    switch (type) {
      case "adm_div":
        return "🏙️";
      case "branch":
        return "🏬";
      case "rubric":
        return "🏢";
      case "object":
        return "🏢";
      case "street":
        return "🛣️";
      case "building":
        return "🏠";
      case "station":
        return "🚌";
      case "attraction":
        return "🎯";
      default:
        return "📍";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "adm_div":
        return "Город";
      case "branch":
        return "Заведение";
      case "rubric":
        return "Категория";
      case "object":
        return "Объект";
      case "street":
        return "Улица";
      case "building":
        return "Дом";
      case "station":
        return "Остановка";
      case "attraction":
        return "Достопримечательность";
      default:
        return type;
    }
  };

  return (
    <label className="grid gap-3 relative">
      <span className="text-base text-muted font-medium">{label}</span>
      <div className="relative">
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={onFocus}
          placeholder={kind === "from" ? "Укажите адрес или место" : "Пункт назначения"}
          className={`w-full rounded-xl border border-line bg-[#0b1124] px-5 text-base outline-none focus:border-accent focus:ring-4 focus:ring-[rgba(63,225,255,.12)] ${
            compact ? "py-3" : "py-4"
          }`}
        />
        
        {/* Кнопка очистки */}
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
        
        {/* Кнопка гео только у from */}
        {kind === "from" && !q && (
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-md border border-neon-cyan/30 bg-panel/80 hover:border-neon-cyan/50 transition-colors duration-300"
            title="Моё местоположение"
            onClick={() => {
              navigator.geolocation?.getCurrentPosition((pos: GeolocationPosition) => {
                const pt = { lon: pos.coords.longitude, lat: pos.coords.latitude };
                const title = `Моё местоположение (${pt.lat.toFixed(5)}, ${pt.lon.toFixed(5)})`;
                setFrom(title, pt);
                (window as any).centerMap2GIS?.(pt.lon, pt.lat);
              });
            }}
          >
            <span className="text-neon-cyan">📍</span>
          </button>
        )}
      </div>

      {/* Список подсказок */}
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
            {list.map((item, idx) => (
              <li
                key={idx}
                className={`flex items-start gap-3 rounded-lg p-2 cursor-pointer select-none ${
                  hoveredIndex === idx ? "bg-white/5" : "hover:bg-white/5"
                }`}
                style={{
                  WebkitUserSelect: "none",
                  WebkitTouchCallout: "none",
                  touchAction: "manipulation",
                }}
                onClick={() => {
                  if (typeof window !== "undefined" && window.innerWidth >= 1024) {
                    choose(item);
                  }
                }}
                onTouchStart={(e) => handleTouchStart(e, idx)}
                onTouchMove={handleTouchMove}
                onTouchEnd={(e) => handleTouchEnd(e, item)}
              >
                <div className="flex-shrink-0 grid h-7 w-7 place-items-center rounded-md bg-[linear-gradient(135deg,rgba(63,225,255,.16),rgba(124,92,255,.16))]">
                  <span>{getIcon(item.type)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold leading-tight text-base">{item.title}</div>
                  <div className="mt-1 text-sm text-muted">
                    <div className="break-words">
                      {selectedCity ? (
                        <span>{selectedCity.title}</span>
                      ) : selectedStreet && selectedStreet.city ? (
                        <span>{selectedStreet.city}</span>
                      ) : (
                        <>
                          {item.type === "adm_div" ? (
                            <span>{item.addr}</span>
                          ) : (
                            <span>
                              {item.addr || item.city || "Адрес"}
                              {item.region && !["adm_div"].includes(item.type) && (
                                <span className="text-muted/80">, {item.region}</span>
                              )}
                            </span>
                          )}
                          {item.region && item.type === "adm_div" && item.region !== item.title && (
                            <span className="text-muted/80"> {item.region}</span>
                          )}
                        </>
                      )}
                      {kind === "to" && typeof item._dist === "number" && (
                        <span className="text-muted/80">
                          {" "}
                          по прямой{" "}
                          {item._dist < 950
                            ? `${Math.round(item._dist)} м`
                            : `${(item._dist / 1000).toFixed(
                                item._dist / 1000 < 10 ? 1 : 0
                              )} км`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex-shrink-0 flex items-center">
                  <span className="inline-block px-3 py-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30 whitespace-nowrap">
                    {getTypeLabel(item.type)}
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
