"use client";
import { useRideStore } from "@/store/useRideStore";
import { fmtDist, fmtMin } from "@/lib/dgis";

export default function RideInfo() {
  const { distance, duration, price } = useRideStore();

  if (!distance || !duration || !price) {
    return null;
  }

  return (
    <div className="flex justify-between items-center rounded-2xl border border-line/20 bg-panel/40 backdrop-blur-sm p-4">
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
  );
}
