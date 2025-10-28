"use client";
import { RideType } from "@entities/ride/model";
import { useRideStore } from "@entities/ride/store";

type RideTypeSelectorProps = {
  compact?: boolean;
  onOpenSettings?: () => void;
};

export default function RideTypeSelector({ compact = false, onOpenSettings }: RideTypeSelectorProps) {
  const { rideType, setRideType } = useRideStore();

  const rideTypes: Array<{
    type: RideType;
    label: string;
    description: string;
    icon: string;
    color: string;
    minPrice: number;
  }> = [
    {
      type: "passenger",
      label: "Легковые",
      description: "129₽",
      icon: "🚗",
      color: "from-blue-500 to-cyan-500",
      minPrice: 129
    },
    {
      type: "cargo",
      label: "Грузовые",
      description: "200₽",
      icon: "🚛",
      color: "from-orange-500 to-red-500",
      minPrice: 200
    },
    {
      type: "delivery",
      label: "Доставка",
      description: "150₽",
      icon: "🚚",
      color: "from-green-500 to-emerald-500",
      minPrice: 150
    },
    {
      type: "scheduled",
      label: "Услуги",
      description: "100₽",
      icon: "🛠️",
      color: "from-purple-500 to-pink-500",
      minPrice: 100
    }
  ];

  if (compact) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {rideTypes.map(({ type, label, icon, color, description }) => (
          <div key={type} className="relative">
            <button
              onClick={() => setRideType(type)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-300 ${
                rideType === type
                  ? `border-neon-cyan bg-gradient-to-r ${color} text-white shadow-lg neon-glow`
                  : "border-line bg-panel/60 text-muted hover:text-white hover:bg-panel/80 hover:border-neon-cyan/50"
              }`}
            >
              <span className="text-xl">{icon}</span>
              <div className="text-left flex-1">
                <div className="font-bold text-sm">{label}</div>
                <div className="text-xs opacity-80">от {description}</div>
              </div>
            </button>
            
            {/* Кнопка настроек - только для выбранного типа */}
            {onOpenSettings && rideType === type && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenSettings();
                }}
                className="absolute top-1/2 right-2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/40 border border-white/20 flex items-center justify-center transition-all duration-300"
                title="Настройки"
              >
                <svg className="w-4 h-4 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {rideTypes.map(({ type, label, description, icon, color }) => (
        <div key={type} className="relative">
          <button
            onClick={() => setRideType(type)}
            className={`w-full p-4 rounded-xl border transition-all duration-300 ${
              rideType === type
                ? `border-neon-cyan bg-gradient-to-br ${color} text-white shadow-lg neon-glow`
                : "border-line bg-panel/60 text-muted hover:border-neon-cyan/50 hover:text-white hover:bg-panel/80"
            }`}
          >
            <div className="text-center">
              <div className="text-3xl mb-2">{icon}</div>
              <div className="font-bold text-base mb-1">{label}</div>
              <div className="text-sm font-medium opacity-90">{description}</div>
            </div>
          </button>
          
          {/* Кнопка настроек - только для выбранного типа */}
          {onOpenSettings && rideType === type && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenSettings();
              }}
              className="absolute top-1/2 right-2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/30 hover:bg-black/40 border border-white/20 flex items-center justify-center transition-all duration-300"
              title="Настройки"
            >
              <svg className="w-4 h-4 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
