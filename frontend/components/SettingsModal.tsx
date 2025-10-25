"use client";
import { useEffect } from "react";
import { useRideStore } from "@/store/useRideStore";
import RideSettings from "@/components/RideSettings";

type SettingsModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { rideType } = useRideStore();

  // Управляем классом modal-open для блокировки скролла
  useEffect(() => {
    if (isOpen) {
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
  }, [isOpen]);

  if (!isOpen) return null;

  const getModalTitle = () => {
    switch (rideType) {
      case "passenger":
        return "Легковые";
      case "delivery":
        return "Доставка";
      case "cargo":
        return "Грузовые";
      case "scheduled":
        return "Услуги";
      default:
        return "Настройки";
    }
  };


  return (
    <>
      {/* Мобильная версия - полноэкранная страница */}
      <div className="lg:hidden fixed inset-0 z-[60] bg-panel/95 backdrop-blur-xl" style={{ height: '100dvh' }}>
        <div className="h-full flex flex-col">
          {/* Шапка с кнопкой "Назад" */}
          <div className="flex-shrink-0 bg-panel/80 backdrop-blur-xl border-b border-neon-cyan/20 p-4" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
            <div className="flex items-center justify-between">
              <button
                onClick={onClose}
                className="flex items-center gap-2 text-neon-cyan hover:text-neon-pink transition-colors duration-300"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span className="text-sm font-medium">Назад</span>
              </button>
              <h1 className="text-lg font-bold bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent flex items-center gap-2">
                <span>⚙️</span>
                <span>{getModalTitle()}</span>
              </h1>
              <div className="w-20"></div> {/* Spacer для центрирования */}
            </div>
          </div>

          {/* Контент */}
          <div className="flex-1 bg-panel/60 backdrop-blur-xl p-4 overflow-y-auto">
            <RideSettings inModal={true} />
          </div>
        </div>
      </div>

      {/* Десктопная версия - обычная модалка */}
      <div 
        className="hidden lg:flex fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm items-center justify-center p-4"
        onClick={onClose}
      >
        <div 
          className="bg-panel/95 backdrop-blur-xl border border-line rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Шапка модального окна */}
          <div className="flex-shrink-0 border-b border-neon-cyan/20 p-6">
            <div className="flex items-center justify-between">
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <svg className="w-6 h-6 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <h1 className="text-lg font-bold bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent flex items-center gap-2 max-w-[200px] truncate">
                <span>⚙️</span>
                <span className="truncate">{getModalTitle()}</span>
              </h1>
              <div className="w-20"></div> {/* Spacer для центрирования */}
            </div>
          </div>

          {/* Контент */}
          <div className="flex-1 p-6 overflow-y-auto">
            <RideSettings inModal={true} />
          </div>
        </div>
      </div>
    </>
  );
}
