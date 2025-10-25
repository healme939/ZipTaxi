"use client";
import { useRideStore } from "@/store/useRideStore";
import { fmtDist, fmtMin } from "@/lib/dgis";

export default function RideInfo() {
  const { distance, duration, price, setShowRideInfo } = useRideStore();

  console.log("🔍 RideInfo: рендеринг с данными:", { distance, duration, price });

  // Показываем заглушку если нет данных о маршруте
  if (!distance || !duration || !price) {
    return (
      <div className="rounded-2xl border border-line/20 bg-panel/40 backdrop-blur-sm p-4 space-y-3">
        <div className="flex justify-center items-center py-8">
          <div className="text-center">
            <div className="text-muted mb-2">Нет данных о маршруте</div>
            <div className="text-xs text-muted">Выберите адреса для расчета</div>
          </div>
        </div>
      </div>
    );
  }

  const handleEdit = () => {
    setShowRideInfo(false);
  };

  return (
    <div className="rounded-2xl border border-line/20 bg-panel/40 backdrop-blur-sm p-4 space-y-3">
      {/* Основная информация о поездке */}
      <div className="flex justify-between items-center">
        {/* Расстояние и время */}
        <div className="flex flex-col gap-1">
          <span className="text-sm text-muted">{fmtDist(distance)} • {fmtMin(duration)}</span>
          <span className="text-xs text-muted">Расстояние и время</span>
        </div>

        {/* Цена с неоновым акцентом */}
        <div className="text-right">
          <span className="text-2xl font-black bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent">
            {price} ₽
          </span>
          <div className="text-xs text-muted">Стоимость</div>
        </div>
      </div>

      {/* Кнопка Изменить */}
      <div className="flex justify-center">
        <button
          onClick={handleEdit}
          className="group relative inline-flex items-center justify-center rounded-xl border border-neon-cyan/30 bg-neon-cyan/10 px-4 py-2 text-sm font-medium text-neon-cyan transition-all duration-300 hover:bg-neon-cyan/20 hover:border-neon-cyan/50 hover:scale-105"
        >
          <svg 
            className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:rotate-12" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" 
            />
          </svg>
          Изменить
        </button>
      </div>
    </div>
  );
}
