"use client";
import { useRideStore } from "@entities/ride/store";
import { calculateRidePrice, getPriceBreakdown } from "@shared/lib/pricing";

type PriceBreakdownProps = {
  compact?: boolean;
};

export default function PriceBreakdown({ compact = false }: PriceBreakdownProps) {
  const { rideSettings, distance, duration, price, surge } = useRideStore();

  if (!distance || !duration || !price) {
    return null;
  }

  const breakdown = getPriceBreakdown(rideSettings, distance, duration, surge);

  if (compact) {
    return (
      <div className="bg-panel/60 backdrop-blur-xl border border-line rounded-lg p-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted">Итого:</span>
          <span className="text-xl font-bold text-neon-cyan">{price} ₽</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-panel/60 backdrop-blur-xl border border-line rounded-xl p-4">
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <span>💰</span>
        Разбивка стоимости
      </h3>
      
      {/* Информация о расстоянии и времени */}
      <div className="mb-4 p-3 bg-panel/40 rounded-lg border border-line/30">
        <div className="flex justify-between items-center">
          <div className="flex flex-col gap-1">
            <span className="text-sm text-muted">
              {(distance / 1000).toFixed(1)} км • {Math.round(duration / 60)} мин
            </span>
            <span className="text-xs text-muted">Расстояние и время</span>
          </div>
          <div className="text-right">
            <span className="text-lg font-bold text-neon-cyan">{price} ₽</span>
            <div className="text-xs text-muted">Стоимость</div>
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
        {/* Базовая стоимость */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted">Базовая стоимость</span>
          <span className="text-sm text-white">{breakdown.basePrice} ₽</span>
        </div>
        
        {/* Стоимость за расстояние */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted">
            Расстояние ({(distance / 1000).toFixed(1)} км)
          </span>
          <span className="text-sm text-white">{breakdown.distancePrice} ₽</span>
        </div>
        
        {/* Стоимость за время */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted">
            Время ({Math.round(duration / 60)} мин)
          </span>
          <span className="text-sm text-white">{breakdown.timePrice} ₽</span>
        </div>
        
        {/* Множители */}
        {breakdown.multipliers.map((multiplier, index) => (
          <div key={index} className="flex justify-between items-center">
            <div>
              <span className="text-sm text-muted">{multiplier.name}</span>
              <div className="text-xs text-muted/60">{multiplier.description}</div>
            </div>
            <span className="text-sm text-yellow-400">×{multiplier.value.toFixed(2)}</span>
          </div>
        ))}
        
        {/* Дополнительные сборы */}
        {breakdown.additionalFees.map((fee, index) => (
          <div key={index} className="flex justify-between items-center">
            <div>
              <span className="text-sm text-muted">{fee.name}</span>
              <div className="text-xs text-muted/60">{fee.description}</div>
            </div>
            <span className="text-sm text-green-400">+{fee.value} ₽</span>
          </div>
        ))}
        
        {/* Динамический коэффициент */}
        {surge > 1 && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted">Повышенный спрос</span>
            <span className="text-sm text-orange-400">×{surge.toFixed(2)}</span>
          </div>
        )}
        
        {/* Разделитель */}
        <div className="border-t border-line my-3"></div>
        
        {/* Итого */}
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-white">Итого</span>
          <span className="text-2xl font-bold text-neon-cyan">{price} ₽</span>
        </div>
      </div>
    </div>
  );
}
