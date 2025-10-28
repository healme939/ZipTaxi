"use client";
import type { GpsStatus } from "@entities/order/model";

type GpsStatusBadgeProps = {
  status: GpsStatus;
  onRetry?: () => void;
};

export default function GpsStatusBadge({ status, onRetry }: GpsStatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case "loading":
        return {
          icon: "⏳",
          text: "GPS...",
          color: "text-yellow-400",
          bgColor: "bg-yellow-500/20",
          borderColor: "border-yellow-500/30"
        };
      case "ok":
        return {
          icon: "📍",
          text: "GPS OK",
          color: "text-green-400",
          bgColor: "bg-green-500/20",
          borderColor: "border-green-500/30"
        };
      case "denied":
        return {
          icon: "🚫",
          text: "GPS заблокирован",
          color: "text-red-400",
          bgColor: "bg-red-500/20",
          borderColor: "border-red-500/30"
        };
      case "unavailable":
        return {
          icon: "❌",
          text: "GPS недоступен",
          color: "text-gray-400",
          bgColor: "bg-gray-500/20",
          borderColor: "border-gray-500/30"
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${config.bgColor} ${config.borderColor}`}>
      <span className="text-sm">{config.icon}</span>
      <span className={`text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
      {(status === "denied" || status === "unavailable") && onRetry && (
        <button
          onClick={onRetry}
          className="text-xs text-neon-cyan hover:text-neon-pink transition-colors"
        >
          Повторить
        </button>
      )}
    </div>
  );
}
