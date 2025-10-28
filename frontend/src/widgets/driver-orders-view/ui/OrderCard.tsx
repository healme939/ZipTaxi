// AI:DOC-REF CONTEXT#components DECISIONS#order-components-2024-12-19 RULES#component-structure
"use client";
import type { Order } from "@entities/order/model";
import { formatDistance } from "@shared/lib/geo";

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

  const getOrderTypeColor = (orderType: string) => {
    switch (orderType) {
      case "PASSENGER": return "bg-green-500/20 text-green-300 border-green-500/30";
      case "CARGO": return "bg-blue-500/20 text-blue-300 border-blue-500/30";
      case "DELIVERY": return "bg-purple-500/20 text-purple-300 border-purple-500/30";
      case "SCHEDULED": return "bg-orange-500/20 text-orange-300 border-orange-500/30";
      default: return "bg-gray-500/20 text-gray-300 border-gray-500/30";
    }
  };

  const getOrderTypeText = (orderType: string) => {
    switch (orderType) {
      case "PASSENGER": return "Пассажир";
      case "CARGO": return "Груз";
      case "DELIVERY": return "Доставка";
      case "SCHEDULED": return "Предзаказ";
      default: return orderType;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "bg-yellow-500/20 text-yellow-300 border-yellow-500/30";
      case "ACCEPTED": return "bg-blue-500/20 text-blue-300 border-blue-500/30";
      case "STARTED": return "bg-green-500/20 text-green-300 border-green-500/30";
      case "COMPLETED": return "bg-gray-500/20 text-gray-300 border-gray-500/30";
      case "CANCELLED": return "bg-red-500/20 text-red-300 border-red-500/30";
      default: return "bg-gray-500/20 text-gray-300 border-gray-500/30";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "PENDING": return "Ожидает";
      case "ACCEPTED": return "Принят";
      case "STARTED": return "В пути";
      case "COMPLETED": return "Завершен";
      case "CANCELLED": return "Отменен";
      default: return status;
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
                <div className="text-base font-medium truncate">{order.fromAddress}</div>
              </div>
            </div>
            
            <div className="flex items-start gap-2 mt-2">
              <div className="flex-shrink-0 w-2 h-2 rounded-full bg-red-400 mt-2"></div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-muted">Куда</div>
                <div className="text-base font-medium truncate">{order.toAddress}</div>
              </div>
            </div>
          </div>

          {/* Комментарий */}
          {order.comment && (
            <div className="mb-3 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <div className="text-sm text-yellow-300">{order.comment}</div>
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
            
            {/* Тип заказа */}
            <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs border ${getOrderTypeColor(order.orderType)}`}>
              {getOrderTypeText(order.orderType)}
            </span>
            
            {/* Статус */}
            <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs border ${getStatusColor(order.status)}`}>
              {getStatusText(order.status)}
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
            {order.status === "PENDING" ? (
              <button
                onClick={() => onAccept(order.id)}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 px-4 rounded-lg font-medium hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Принимаем..." : "Принять"}
              </button>
            ) : (
              <div className="flex-1 text-center py-3 px-4 text-muted">
                {getStatusText(order.status)}
              </div>
            )}
            
            {/* Сумма заказа */}
            {order.price && (
              <div className="text-right">
                <div className="text-3xl font-bold text-neon-cyan">
                  {order.price} ₽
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
