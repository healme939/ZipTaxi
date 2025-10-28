"use client";
import { useRideStore } from "@entities/ride/store";
import { calcPrice, getRoute } from "@shared/lib/dgis";
import { api } from "@shared/api";

export default function SearchButton() {
  const { 
    fromPoint, 
    toPoint, 
    fromLabel, 
    toLabel, 
    tariff, 
    surge, 
    setCalc, 
    setLoading, 
    loading,
    rideType,
    rideSettings,
    setCurrentOrder,
    setOrderError,
    setSearchingDriver,
    isSearchingDriver,
    setShowRideInfo,
    distance,
    duration,
    price
  } = useRideStore();

  async function onClick() {
    if (!fromPoint || !toPoint) return;
    try {
      setLoading(true);
      setOrderError(null);
      
      // 1. Рассчитываем маршрут
      const { d, t } = await getRoute(fromPoint, toPoint);
      const price = calcPrice(tariff, surge, d, t);
      setCalc(d, t, price);
      
      // Небольшая задержка чтобы store успел обновиться
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // 2. Показываем информацию о поездке
      setShowRideInfo(true);
      
      // 2. Создаем заказ
      console.log('🚀 Создаем заказ:', { fromLabel, toLabel, fromPoint, toPoint, price, rideType });
      
      const orderData = {
        userId: "user-1", // В реальном приложении это будет из auth
        fromAddress: fromLabel,
        fromPoint: { lat: fromPoint.lat, lng: fromPoint.lon },
        toAddress: toLabel,
        toPoint: { lat: toPoint.lat, lng: toPoint.lon },
        distance: d,
        duration: t,
        price: price,
        orderType: (rideType === "passenger" ? "PASSENGER" : 
                   rideType === "cargo" ? "CARGO" : 
                   rideType === "delivery" ? "DELIVERY" : "PASSENGER") as "PASSENGER" | "CARGO" | "DELIVERY" | "SCHEDULED",
        settings: rideSettings,
        comment: ""
      };
      
      const result = await api.createOrder(orderData);
      
      if (result.error) {
        throw new Error(result.error);
      }
      
      console.log('✅ Заказ создан:', result.data);
      setCurrentOrder(result.data || null);
      
      // Запускаем поиск водителя
      setSearchingDriver(true);
      
      // Показываем уведомление
      alert(`Заказ создан! ID: ${result.data?.id}. Ищем водителя...`);
      
    } catch (e: any) {
      console.error('❌ Ошибка создания заказа:', e);
      setOrderError(e?.message ?? "Ошибка создания заказа");
      alert(e?.message ?? "Ошибка создания заказа");
    } finally {
      setLoading(false);
    }
  }

  const disabled = !fromPoint || !toPoint || loading || !distance || !duration || !price;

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
          {loading ? "Создаем заказ..." : 
           isSearchingDriver ? "Ищем водителя..." : 
           !distance || !duration || !price ? "Выберите адреса" :
           "Найти поездку"}
        </span>
      </div>
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-neon-cyan/20 via-neon-purple/20 to-neon-pink/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </button>
  );
}
