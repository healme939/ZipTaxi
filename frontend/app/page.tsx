"use client";
import { useState } from "react";

import Map2GIS from "@/components/Map2GIS";
import AddressField from "@/components/AddressField";
import Farebar from "@/components/Farebar";
import SearchButton from "@/components/SearchButton";
import SwapButton from "@/components/SwapButton";
import Brand from "@/components/Brand";
import MobilePages from "@/components/MobilePages";
import RideTypeSelector from "@/components/RideTypeSelector";
import SettingsModal from "@/components/SettingsModal";
import PriceBreakdown from "@/components/PriceBreakdown";
import { useRideStore } from "@/store/useRideStore";

export default function Page() {
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const { currentOrder, orderError } = useRideStore();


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
              <div className="grid gap-6 rounded-3xl border border-line/20 bg-panel/60 backdrop-blur-xl p-6 neon-purple">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent">
                  Параметры поездки
                </h2>

                {/* Откуда */}
                <AddressField kind="from" label="Откуда" />

                {/* Кнопка «поменять местами» */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 -my-1">
                  <span className="h-px bg-gradient-to-r from-transparent via-neon-cyan/30 to-transparent" />
                  <SwapButton />
                  <span className="h-px bg-gradient-to-r from-transparent via-neon-pink/30 to-transparent" />
                </div>

                {/* Куда */}
                <AddressField kind="to" label="Куда" />

                {/* Выбор типа заказа - над блоком с ценой */}
                <div>
                  <h3 className="text-sm font-medium text-muted mb-2">Тип заказа</h3>
                  <RideTypeSelector 
                    compact={true} 
                    onOpenSettings={() => setIsSettingsModalOpen(true)}
                  />
                </div>

                {/* Тарифы + Цена */}
                <Farebar />

                {/* Разбивка стоимости */}
                <PriceBreakdown />

                {/* Кнопка поиска — в самом низу */}
                <SearchButton />
                
                {/* Статус заказа */}
                {currentOrder && (
                  <div className="mt-4 p-4 bg-green-500/20 border border-green-500/30 rounded-lg">
                    <div className="text-green-400 font-medium">✅ Заказ создан!</div>
                    <div className="text-sm text-green-300 mt-1">
                      ID: {currentOrder.id} | Статус: {currentOrder.status}
                    </div>
                  </div>
                )}
                
                {/* Ошибка создания заказа */}
                {orderError && (
                  <div className="mt-4 p-4 bg-red-500/20 border border-red-500/30 rounded-lg">
                    <div className="text-red-400 font-medium">❌ Ошибка создания заказа</div>
                    <div className="text-sm text-red-300 mt-1">{orderError}</div>
                  </div>
                )}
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