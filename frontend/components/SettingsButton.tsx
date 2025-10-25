"use client";
import { useRideStore } from "@/store/useRideStore";

type SettingsButtonProps = {
  onClick: () => void;
  compact?: boolean;
};

export default function SettingsButton({ onClick, compact = false }: SettingsButtonProps) {
  const { rideType } = useRideStore();

  const getButtonText = () => {
    switch (rideType) {
      case "passenger":
        return "Настройки пассажиров";
      case "delivery":
        return "Настройки доставки";
      case "cargo":
        return "Настройки груза";
      case "scheduled":
        return "Настройки предзаказа";
      default:
        return "Настройки";
    }
  };

  const getButtonIcon = () => {
    switch (rideType) {
      case "passenger":
        return "👥";
      case "delivery":
        return "🚚";
      case "cargo":
        return "📦";
      case "scheduled":
        return "⏰";
      default:
        return "⚙️";
    }
  };

  if (compact) {
    return (
      <button
        onClick={onClick}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-line bg-panel/60 text-muted hover:text-white hover:bg-panel/80 transition-colors text-sm"
      >
        <span>{getButtonIcon()}</span>
        <span>Настройки</span>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-3 rounded-xl border border-line bg-panel/60 text-white hover:bg-panel/80 transition-colors"
    >
      <span className="text-lg">{getButtonIcon()}</span>
      <div className="text-left">
        <div className="font-medium">{getButtonText()}</div>
        <div className="text-xs text-muted">Настроить параметры</div>
      </div>
      <svg className="w-5 h-5 text-muted ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </button>
  );
}
