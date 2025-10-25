// AI:DOC-REF CONTEXT#components DECISIONS#mobile-architecture-2024-12-19 RULES#component-structure
"use client";
import { useState, useEffect } from "react";
import Map2GIS from "@/components/Map2GIS";
import AddressField from "@/components/AddressField";
import RideTypeSelector from "@/components/RideTypeSelector";
import { useRideStore } from "@/store/useRideStore";
import { getRoute } from "@/lib/dgis";
import { calculateRidePrice } from "@/lib/pricing";
import { apiUtils } from "@/lib/api";

type MobilePagesProps = {
  isSettingsModalOpen: boolean;
  setIsSettingsModalOpen: (open: boolean) => void;
};

export default function MobilePages({ isSettingsModalOpen, setIsSettingsModalOpen }: MobilePagesProps) {
  const [currentPage, setCurrentPage] = useState<"main" | "addresses">("main");
  const [editingField, setEditingField] = useState<"from" | "to" | null>(null);
  const { fromLabel, toLabel, fromPoint, toPoint, surge, setCalc, setLoading, loading, distance, duration, price, clearFrom, clearTo, rideSettings } = useRideStore();

  // Функция для расчета поездки
  const calculateRide = async () => {
    if (!fromPoint || !toPoint) {
      console.log("❌ Нет точек для расчета:", { fromPoint, toPoint });
      return;
    }
    try {
      console.log("🚀 Начинаем расчет поездки:", { fromPoint, toPoint, rideSettings, surge });
      setLoading(true);
      const { d, t } = await getRoute(fromPoint, toPoint);
      const price = calculateRidePrice(rideSettings, d, t, surge);
      console.log("✅ Расчет завершен:", { distance: d, duration: t, price });
      setCalc(d, t, price);
    } catch (e: any) {
      console.error("❌ Ошибка расчета:", e);
      alert(e?.message ?? "Ошибка маршрута");
    } finally {
      setLoading(false);
    }
  };

  // Функция для создания заказа
  const handleOrder = async () => {
    if (!fromPoint || !toPoint || !fromLabel || !toLabel) {
      console.log("❌ Недостаточно данных для заказа:", { fromPoint, toPoint, fromLabel, toLabel });
      return;
    }

    try {
      console.log("🚀 Создаем заказ:", {
        fromPoint,
        toPoint,
        fromLabel,
        toLabel,
        rideSettings,
        distance,
        duration,
        price
      });

      setLoading(true);

      const order = await apiUtils.createOrderWithPrice(
        { lat: fromPoint.lat, lng: fromPoint.lon },
        { lat: toPoint.lat, lng: toPoint.lon },
        fromLabel,
        toLabel,
        rideSettings.type.toUpperCase() as 'PASSENGER' | 'CARGO' | 'DELIVERY' | 'SCHEDULED',
        rideSettings,
        `Заказ ${rideSettings.type}`
      );

      if (order) {
        console.log("✅ Заказ успешно создан:", order);
        alert(`Заказ создан! ID: ${order.id}\nЦена: ${order.price}₽\nСтатус: ${order.status}`);
      } else {
        console.error("❌ Ошибка создания заказа");
        alert("Не удалось создать заказ. Попробуйте еще раз.");
      }
    } catch (err) {
      console.error("💥 Ошибка при создании заказа:", err);
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка';
      alert(`Ошибка создания заказа: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Автоматически рассчитываем поездку когда оба адреса выбраны
  useEffect(() => {
    console.log("🔍 Проверка расчета поездки:", {
      fromPoint,
      toPoint,
      distance,
      loading,
      shouldCalculate: fromPoint && toPoint && !distance && !loading
    });
    
    if (fromPoint && toPoint && !distance && !loading) {
      console.log("✅ Запускаем расчет поездки");
      calculateRide();
    }
  }, [fromPoint, toPoint, rideSettings]);

  // Управляем классом modal-open только для страницы адресов
  useEffect(() => {
    if (currentPage === "addresses") {
      document.documentElement.classList.add("modal-open");
      document.body.classList.add("modal-open");
    } else {
      document.documentElement.classList.remove("modal-open");
      document.body.classList.remove("modal-open");
    }
    
    // Очистка при размонтировании
    return () => {
      document.documentElement.classList.remove("modal-open");
      document.body.classList.remove("modal-open");
    };
  }, [currentPage]);

  // Автоматически закрываем вторую страницу когда оба адреса выбраны
  useEffect(() => {
    console.log("🔍 Проверка автозакрытия:", {
      currentPage,
      fromLabel,
      toLabel,
      fromPoint,
      toPoint,
      shouldClose: currentPage === "addresses" && fromLabel && toLabel && fromPoint && toPoint
    });
    
    if (currentPage === "addresses" && fromLabel && toLabel && fromPoint && toPoint) {
      console.log("✅ Автоматически закрываем вторую страницу");
      setCurrentPage("main");
      setEditingField(null);
    }
  }, [currentPage, fromLabel, toLabel, fromPoint, toPoint]);



  if (currentPage === "main") {
    return (
      <div className="h-screen flex flex-col overflow-hidden" style={{ height: '100dvh' }}>
        {/* Карта - адаптивная высота */}
        <div className="flex-1 w-full overflow-hidden min-h-0">
          <Map2GIS />
        </div>

        {/* Урезанная панель параметров - внизу экрана с учетом safe area */}
        <div className="flex-shrink-0 bg-panel/80 backdrop-blur-xl border-t border-neon-cyan/20 p-4 pb-safe relative">
          {/* Неоновое свечение сверху панели */}
          <div className="absolute -top-1 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-neon-cyan to-transparent opacity-60 blur-sm"></div>
          <div className="absolute -top-2 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-neon-cyan/40 to-transparent opacity-40 blur-md"></div>
          <div className="absolute -top-3 left-0 right-0 h-3 bg-gradient-to-r from-transparent via-neon-cyan/20 to-transparent opacity-30 blur-lg"></div>
          <div className="flex flex-col gap-4">
            {/* Показываем выбранные адреса или поле "Куда" */}
            {console.log("🔍 Проверка отображения адресов:", { fromLabel, toLabel, shouldShow: fromLabel && toLabel })}
            {fromLabel && toLabel ? (
              <div className="flex flex-col gap-3">
                {/* Откуда */}
                <div className="flex items-center gap-3 p-3 rounded-xl border border-line bg-[#0b1124]">
                  <div className="flex-shrink-0 grid h-8 w-8 place-items-center rounded-md bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                    <span className="text-green-400">📍</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-muted">Откуда</div>
                    <div className="text-base font-medium truncate">{fromLabel}</div>
                  </div>
                  <button
                    onClick={() => {
                      clearFrom(); // Очищаем только адрес "Откуда"
                      setEditingField("from");
                      setCurrentPage("addresses");
                    }}
                    className="flex-shrink-0 grid h-8 w-8 place-items-center rounded-md border border-neon-cyan/30 bg-neon-cyan/10 hover:bg-neon-cyan/20 transition-colors"
                  >
                    <svg className="w-4 h-4 text-neon-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                </div>

                {/* Куда */}
                <div className="flex items-center gap-3 p-3 rounded-xl border border-line bg-[#0b1124]">
                  <div className="flex-shrink-0 grid h-8 w-8 place-items-center rounded-md bg-gradient-to-r from-red-500/20 to-pink-500/20">
                    <span className="text-red-400">🎯</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-muted">Куда</div>
                    <div className="text-base font-medium truncate">{toLabel}</div>
                  </div>
                  <button
                    onClick={() => {
                      clearTo(); // Очищаем только адрес "Куда"
                      setEditingField("to");
                      setCurrentPage("addresses");
                    }}
                    className="flex-shrink-0 grid h-8 w-8 place-items-center rounded-md border border-neon-cyan/30 bg-neon-cyan/10 hover:bg-neon-cyan/20 transition-colors"
                  >
                    <svg className="w-4 h-4 text-neon-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                </div>
              </div>
            ) : (
              /* Поле "Куда" если адреса не выбраны */
              <AddressField 
                kind="to" 
                label="Куда" 
                onFocus={() => setCurrentPage("addresses")}
                compact={true}
              />
            )}

            {/* Типы заказа */}
            <div className="mb-4">
              <RideTypeSelector 
                compact={true} 
                onOpenSettings={() => setIsSettingsModalOpen(true)}
              />
            </div>

            {/* Параметры поездки и кнопка заказа */}
            {fromLabel && toLabel && (
              <div className="flex flex-col gap-3 mb-4">
                {/* Отладочная информация */}
                {console.log("🔍 Отображение параметров:", { fromLabel, toLabel, distance, duration, price })}
                
                {/* Параметры поездки */}
                {distance && duration && price && (
                  <div className="flex justify-between items-center p-3 rounded-xl border border-line bg-[#0b1124]">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-lg font-bold text-neon-cyan">{distance < 950 ? `${Math.round(distance)} м` : `${(distance / 1000).toFixed(distance / 1000 < 10 ? 1 : 0)} км`}</div>
                        <div className="text-xs text-muted">расстояние</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-neon-purple">{Math.round(duration / 60)} мин</div>
                        <div className="text-xs text-muted">время</div>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-neon-pink">{price} ₽</div>
                      <div className="text-xs text-muted">стоимость</div>
                    </div>
                  </div>
                )}

                {/* Кнопка заказа */}
                <button
                  disabled={!fromPoint || !toPoint || loading}
                  onClick={handleOrder}
                  className="group relative inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink px-6 py-4 font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:hover:scale-100 neon-glow"
                >
                  {loading && (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  )}
                  <span className="relative z-10">
                    {loading ? "Расчет..." : "Заказать поездку"}
                  </span>
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-neon-cyan/20 via-neon-purple/20 to-neon-pink/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-panel/95 backdrop-blur-xl" style={{ height: '100dvh' }}>
      <div className="h-full flex flex-col">
        {/* Шапка с кнопкой "Назад" */}
        <div className="flex-shrink-0 bg-panel/80 backdrop-blur-xl border-b border-neon-cyan/20 p-4" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentPage("main")}
              className="flex items-center gap-2 text-neon-cyan hover:text-neon-pink transition-colors duration-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm font-medium">Назад</span>
            </button>
            <h1 className="text-lg font-bold bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent">
              Адреса поездки
            </h1>
            <div className="w-20"></div> {/* Spacer для центрирования */}
          </div>
        </div>

        {/* Контент */}
        <div className="flex-1 bg-panel/60 backdrop-blur-xl p-4 overflow-y-auto">
          <div className="flex flex-col gap-6">
            {/* Откуда */}
            <AddressField 
              kind="from" 
              label="Откуда" 
              showMapButton={true}
              autoFocus={editingField === "from"}
            />

            {/* Куда */}
            <AddressField 
              kind="to" 
              label="Куда" 
              showMapButton={true}
              autoFocus={editingField === "to" || (!editingField && !fromLabel)}
            />
          </div>
        </div>
      </div>

    </div>
  );
}
