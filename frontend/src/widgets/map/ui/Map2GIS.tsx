/**
 * UI компонент для карты 2GIS
 * ТОЛЬКО визуальная часть
 */
"use client";
import { useMap } from "../model/use-map";

export default function Map2GIS() {
  const {
    containerRef,
    userLocation,
    selectedAddress,
    isMobile,
    isSelectingOnMap,
    confirmAddress,
    cancelAddress,
  } = useMap();

  return (
    <div ref={containerRef} className="h-full w-full bg-gray-200 relative">
      {/* Информация о радиусе погрешности */}
      {userLocation?.accuracy && (
        <div className="absolute top-4 left-4 z-10 bg-white rounded-lg shadow-lg px-3 py-2 text-sm">
          <div className="font-semibold">
            {userLocation.accuracy < 50 ? "🎯 Точное местоположение" : 
             userLocation.accuracy < 500 ? "📍 Хорошая точность" : 
             "⚠️ Приблизительное местоположение"}
          </div>
          <div>{Math.floor(userLocation.accuracy)} м</div>
        </div>
      )}

      {/* Красный pin-маркер для выбора адреса */}
      {isSelectingOnMap && (
        <>
          {/* Красный pin-маркер */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
            style={{ marginTop: "-28px" }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              className="drop-shadow-lg"
            >
              <path
                fill="#ef4444"
                d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
              />
            </svg>
          </div>

          {/* Подсказка подтверждения адреса */}
          {selectedAddress && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[calc(100%+60px)] z-30 bg-white rounded-xl shadow-2xl p-3 border border-gray-200 w-[280px]">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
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
                      onClick={confirmAddress}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white text-sm font-medium py-1.5 px-3 rounded-lg transition-colors"
                    >
                      Да
                    </button>
                    <button
                      onClick={cancelAddress}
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
