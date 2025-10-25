// AI:DOC-REF CONTEXT#components DECISIONS#order-components-2024-12-19 RULES#component-structure
"use client";
import { Order } from "@/types/orders";
import { formatDistance } from "@/lib/geo";

type OrderCardProps = {
  order: Order;
  distance?: number;
  onAccept: (orderId: string) => void;
  onOpenMap: (orderId: string) => void;
  loading?: boolean;
};

export default function OrderCard({ 
  order, 
  distance, 
  onAccept, 
  onOpenMap, 
  loading = false 
}: OrderCardProps) {

  const getFareClassColor = (fareClass: string) => {
    switch (fareClass) {
      case "economy": return "bg-green-500/20 text-green-300 border-green-500/30";
      case "comfort": return "bg-blue-500/20 text-blue-300 border-blue-500/30";
      case "business": return "bg-purple-500/20 text-purple-300 border-purple-500/30";
      default: return "bg-gray-500/20 text-gray-300 border-gray-500/30";
    }
  };

  const getPaymentIcon = (payment: string) => {
    return payment === "cash" ? "💵" : "💳";
  };

  const getFareClassText = (fareClass: string) => {
    switch (fareClass) {
      case "economy": return "Эконом";
      case "comfort": return "Комфорт";
      case "business": return "Бизнес";
      default: return fareClass;
    }
  };

  return (
    <div className="bg-panel/80 backdrop-blur-xl border border-line rounded-xl p-4 hover:border-neon-cyan/30 transition-colors">
      <div className="flex gap-4">
        {/* Левая часть - основная информация */}
        <div className="flex-1 min-w-0">
          {/* Адреса */}
          <div className="mb-3">
            <div className="flex items-start gap-2">
              <div className="flex-shrink-0 w-2 h-2 rounded-full bg-green-400 mt-2"></div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-muted">Откуда</div>
                <div className="text-base font-medium truncate">{order.pickup.address}</div>
              </div>
            </div>
            
            <div className="flex items-start gap-2 mt-2">
              <div className="flex-shrink-0 w-2 h-2 rounded-full bg-red-400 mt-2"></div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-muted">Куда</div>
                <div className="text-base font-medium truncate">{order.dropoff.address}</div>
              </div>
            </div>
          </div>

          {/* Комментарий */}
          {order.note && (
            <div className="mb-3 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <div className="text-sm text-yellow-300">{order.note}</div>
            </div>
          )}

          {/* Информация о заказе */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {/* Зона */}
            {order.zoneName && (
              <span className="inline-flex items-center px-2 py-1 bg-neon-cyan/20 text-neon-cyan rounded-lg text-xs border border-neon-cyan/30">
                {order.zoneName}
              </span>
            )}
            
            {/* Тариф */}
            <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs border ${getFareClassColor(order.fareClass)}`}>
              {getFareClassText(order.fareClass)}
            </span>
            
            {/* Оплата */}
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-500/20 text-gray-300 rounded-lg text-xs border border-gray-500/30">
              {getPaymentIcon(order.payment)}
              {order.payment === "cash" ? "Наличные" : "Карта"}
            </span>
          </div>

          {/* Детали */}
          <div className="flex items-center gap-4 text-sm text-muted mb-4">
            {distance && (
              <span>📏 {formatDistance(distance)}</span>
            )}
          </div>

          {/* Кнопка принять и сумма */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onAccept(order.id)}
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 px-4 rounded-lg font-medium hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Принимаем..." : "Принять"}
            </button>
            
            {/* Сумма заказа */}
            {order.priceEstimate && (
              <div className="text-right">
                <div className="text-3xl font-bold text-neon-cyan">
                  {order.priceEstimate} ₽
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Правая часть - маршрут */}
        <div className="flex flex-col items-center gap-2 w-20">
          {/* Сложный маршрут */}
          <div className="relative w-16 h-24">
            <svg className="w-full h-full" viewBox="0 0 64 96">
              {/* Сложная линия маршрута с поворотами */}
              <path
                d="M32 8 Q20 16, 16 24 Q12 32, 20 40 Q28 48, 32 56 Q36 64, 28 72 Q20 80, 32 88"
                stroke="url(#routeGradient)"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              
              {/* Дополнительные детали маршрута */}
              <path
                d="M16 24 Q24 28, 20 40"
                stroke="url(#routeGradient)"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.7"
              />
              
              {/* Иконка старта */}
              <g transform="translate(28, 4)">
                <circle cx="4" cy="4" r="6" fill="#10b981" />
                <text x="4" y="7" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">🚗</text>
              </g>
              
              {/* Иконка финиша */}
              <g transform="translate(28, 84)">
                <circle cx="4" cy="4" r="6" fill="#ef4444" />
                <text x="4" y="7" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">🏁</text>
              </g>
              
              {/* Градиент для линии */}
              <defs>
                <linearGradient id="routeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="50%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#ef4444" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          
          {/* Кнопка открыть карту */}
          <button
            onClick={() => onOpenMap(order.id)}
            className="text-xs text-neon-cyan hover:text-neon-pink transition-colors"
          >
            Открыть карту
          </button>
        </div>
      </div>
    </div>
  );
}
