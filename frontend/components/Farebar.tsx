"use client";
import { useEffect } from "react";
import { useRideStore } from "@/store/useRideStore";
import { getRoute, fmtDist, fmtMin } from "@/lib/dgis";
import { calculateRidePrice } from "@/lib/pricing";

export default function Farebar() {
  const { 
    tariff, setTariff, surge, fromPoint, toPoint, distance, duration, price, setCalc, setLoading,
    rideSettings 
  } = useRideStore();

  // пересчитать, когда есть обе точки/смена тарифа/настроек
  async function recalc() {
    if (!fromPoint || !toPoint) return;
    try {
      setLoading(true);
      const { d, t } = await getRoute(fromPoint, toPoint);
      
      // Используем новую систему ценообразования
      const newPrice = calculateRidePrice(rideSettings, d, t, surge);
      
      setCalc(d, t, newPrice);
    } catch (e:any) {
      setCalc(undefined, undefined, undefined);
      alert(e?.message ?? "Ошибка маршрута");
    } finally {
      setLoading(false);
    }
  }

  // Автоматический пересчет при смене тарифа, точек или настроек
  useEffect(() => {
    if (fromPoint && toPoint) {
      recalc();
    }
  }, [tariff, fromPoint, toPoint, rideSettings]);

  return (
    <div className="flex justify-between items-center rounded-2xl border border-line/20 bg-panel/40 backdrop-blur-sm p-4">
      {/* Расстояние и время */}
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted">{fmtDist(distance)} • {fmtMin(duration)}</span>
        <span className="text-sm text-muted">Расстояние и время</span>
      </div>

      {/* Цена с неоновым акцентом */}
      <div className="text-right">
        <span className="text-2xl font-black bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent">
          {price?`${price} ₽`:"— ₽"}
        </span>
        <div className="text-xs text-muted">Стоимость</div>
      </div>
    </div>
  );
}
