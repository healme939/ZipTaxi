"use client";
import { useState, useEffect } from "react";

import Map2GIS from "@widgets/map/ui/Map2GIS";
import AddressField from "@features/address-autocomplete/ui/AddressField";
import SearchButton from "@features/create-order/ui/SearchButton";
import SwapButton from "@widgets/ride-form/ui/SwapButton";
import Brand from "@shared/ui/Brand";
import MobilePages from "@widgets/ride-form/ui/MobilePages";
import RideTypeSelector from "@widgets/ride-form/ui/RideTypeSelector";
import SettingsModal from "@widgets/settings-modal/ui/SettingsModal";
import RideInfo from "@shared/ui/RideInfo";
import CancelButton from "@features/create-order/ui/CancelButton";
import { useRideStore } from "@entities/ride/store";
import { getRoute, calcPrice } from "@shared/lib/dgis";

export default function Page() {
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const {
    currentOrder,
    orderError,
    isSearchingDriver,
    showRideInfo,
    distance,
    duration,
    price,
    fromPoint,
    toPoint,
    tariff,
    surge,
    setCalc,
    setLoading
  } = useRideStore();

  // Автоматический расчет маршрута когда выбраны оба адреса
  useEffect(() => {
    const calculateRoute = async () => {
      if (!fromPoint || !toPoint || distance) return; // Не пересчитываем если уже есть данные

      try {
        setLoading(true);
        const { d, t } = await getRoute(fromPoint, toPoint);
        const calculatedPrice = calcPrice(tariff, surge, d, t);
        setCalc(d, t, calculatedPrice);
        console.log("🛣️ Автоматический расчет маршрута:", { d, t, calculatedPrice });
      } catch (error) {
        console.error("❌ Ошибка автоматического расчета маршрута:", error);
      } finally {
        setLoading(false);
      }
    };

    calculateRoute();
  }, [fromPoint, toPoint, tariff, surge, distance, setCalc, setLoading]);


  return (
    <>
      {/* Неоновая шапка - только на десктопе */}
      <header className="hidden lg:block sticky top-0 z-50 border-b border-line/20 bg-panel/80 backdrop-blur-xl">
        <div className="mx-auto flex w-[min(1060px,92vw)] items-center justify-between py-4">
          <Brand />
          <nav className="text-sm">
            <a className="ml-6 hover:text-neon-cyan transition-colors duration-300" href="#tariffs">Тарифы</a>
            <a className="ml-6 hover:text-neon-pink transition-colors duration-300" href="#support">Поддержка</a>
            <a className="ml-6 hover:text-neon-purple transition-colors duration-300" href="/driver/orders">Водитель</a>
          </nav>
        </div>
      </header>

      <main>
        {/* Мобильная версия: двухстраничный интерфейс */}
        <div className="block lg:hidden">
          <MobilePages
            isSettingsModalOpen={isSettingsModalOpen}
            setIsSettingsModalOpen={setIsSettingsModalOpen}
          />
        </div>

        {/* Десктопная версия: карта слева, параметры справа */}
        <div className="hidden lg:block">
          <div className="mx-auto w-[min(1060px,92vw)]">
            <div className="grid grid-cols-2 gap-8 py-8">
              {/* Карта слева */}
              <div className="overflow-hidden rounded-3xl border border-neon-cyan/20 bg-panel/50 backdrop-blur-sm neon-glow">
                <Map2GIS />
              </div>

              {/* Параметры справа */}
              <div className="flex flex-col h-[750px] rounded-3xl border border-line/20 bg-panel/60 backdrop-blur-xl p-6 neon-purple">

                {!isSearchingDriver &&
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent mb-6">
                    Параметры поездки
                  </h2>
                }

                {/* Основное содержимое с фиксированной высотой */}
                <div className="flex-1 flex flex-col min-h-0">
                  {/* Показываем форму только если не ищем водителя */}
                  {!isSearchingDriver && (
                    <>
                      {/* Откуда */}
                      <AddressField kind="from" label="Откуда" showMapButton={true} />

                      {/* Кнопка «поменять местами» */}
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 -my-1 mt-6">
                        <span className="h-px bg-gradient-to-r from-transparent via-neon-cyan/30 to-transparent" />
                        <SwapButton />
                        <span className="h-px bg-gradient-to-r from-transparent via-neon-pink/30 to-transparent" />
                      </div>

                      {/* Куда */}
                      <AddressField kind="to" label="Куда" />

                      {/* Типы заказа - всегда показываем */}
                      <div className="mt-8">
                        <RideTypeSelector
                          compact={true}
                          onOpenSettings={() => setIsSettingsModalOpen(true)}
                        />
                      </div>
                    </>
                  )}

                  {/* Показываем поиск водителя */}
                  {isSearchingDriver && (
                    <div className="flex-1 flex flex-col items-center justify-center gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent mb-2">
                          Ищем водителя...
                        </div>
                        <div className="text-muted">
                          Пожалуйста, подождите
                        </div>
                      </div>

                      {/* Анимация загрузки */}
                      <div className="flex space-x-2">
                        <div className="w-3 h-3 bg-neon-cyan rounded-full animate-bounce"></div>
                        <div className="w-3 h-3 bg-neon-purple rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-3 h-3 bg-neon-pink rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  )}

                  {/* Информация о поездке - прямо над кнопкой */}
                  <div className="mt-auto ">
                    <div className="mb-6">
                      <RideInfo />
                    </div>


                     {/* Кнопка поиска — в самом низу */}
                     {isSearchingDriver ? (
                       <CancelButton />
                     ) : (
                       <SearchButton />
                     )}
                  </div>
                </div>

                {/* Статус заказа - фиксированная область внизу */}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="hidden lg:block mt-12 border-t border-line/20 bg-panel/40 backdrop-blur-xl py-6">
        <div className="mx-auto w-[min(1060px,92vw)] text-muted text-sm text-center">
          © 2025 ZipTaxi. Все права защищены.
        </div>
      </footer>

      {/* Модальное окно настроек */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
    </>
  );
}