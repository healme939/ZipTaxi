"use client";
import { useRideStore } from "@/store/useRideStore";
import { calcPrice, getRoute } from "@/lib/dgis";

export default function SearchButton() {
  const { fromPoint, toPoint, tariff, surge, setCalc, setLoading, loading } = useRideStore();

  async function onClick() {
    if (!fromPoint || !toPoint) return;
    try {
      setLoading(true);
      const { d, t } = await getRoute(fromPoint, toPoint);
      setCalc(d, t, calcPrice(tariff, surge, d, t));
      // тут можно нарисовать маршрут на карте, если потребуется
    } catch (e:any) {
      alert(e?.message ?? "Ошибка маршрута");
    } finally {
      setLoading(false);
    }
  }

  const disabled = !fromPoint || !toPoint || loading;

  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className="group relative inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink px-6 py-4 font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:hover:scale-100 neon-glow">
      <div className="flex items-center justify-center gap-2">
        {loading && (
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        )}
        <span className="relative z-10">
          {loading ? "Поиск..." : "Найти поездку"}
        </span>
      </div>
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-neon-cyan/20 via-neon-purple/20 to-neon-pink/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </button>
  );
}
