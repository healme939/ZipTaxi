"use client";
import { PassengerRideSettings } from "@entities/ride/model";
import { useRideStore } from "@entities/ride/store";

type PassengerSettingsProps = {
  compact?: boolean;
  inModal?: boolean;
};

export default function PassengerSettings({ compact = false, inModal = false }: PassengerSettingsProps) {
  const { rideSettings, updatePassengerSettings } = useRideStore();
  const settings = rideSettings.passenger;

  if (!settings) return null;

  const handleToggle = (key: keyof PassengerRideSettings, value: boolean) => {
    updatePassengerSettings({ [key]: value });
  };

  const handleNumberChange = (key: keyof PassengerRideSettings, value: number) => {
    updatePassengerSettings({ [key]: value });
  };

  const handleSelectChange = (key: keyof PassengerRideSettings, value: string) => {
    updatePassengerSettings({ [key]: value as any });
  };

  if (compact) {
    return (
      <div className="space-y-3">
        {/* Комфорт */}
        <div>
          <label className="block text-sm font-medium text-muted mb-2">Класс комфорта</label>
          <div className="flex justify-center">
            <div className="inline-flex gap-1 rounded-xl border border-neon-cyan/20 bg-panel/60 p-1">
              {(["economy", "comfort", "business"] as const).map((comfort) => (
                <button
                  key={comfort}
                  onClick={() => handleSelectChange("comfort", comfort)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition-all duration-300 ${
                    settings.comfort === comfort
                      ? "bg-gradient-to-r from-neon-cyan to-neon-purple text-white shadow-lg neon-glow"
                      : "text-muted hover:text-neon-cyan hover:bg-neon-cyan/10"
                  }`}
                >
                  {comfort === "economy" ? "Эконом" : 
                   comfort === "comfort" ? "Комфорт" : "Бизнес"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Детское кресло */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-white">
            <input
              type="checkbox"
              checked={settings.needChildSeat}
              onChange={(e) => handleToggle("needChildSeat", e.target.checked)}
              className="w-4 h-4 rounded border-line bg-panel text-neon-cyan focus:ring-neon-cyan focus:ring-2"
            />
            <span>🪑 Детское кресло (+150₽)</span>
          </label>
        </div>

        {/* Багаж */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-white mb-2">
            <input
              type="checkbox"
              checked={settings.hasLuggage}
              onChange={(e) => {
                handleToggle("hasLuggage", e.target.checked);
                if (!e.target.checked) {
                  handleSelectChange("luggageSize", "small");
                }
              }}
              className="w-4 h-4 rounded border-line bg-panel text-neon-cyan focus:ring-neon-cyan focus:ring-2"
            />
            <span>🧳 Багаж</span>
          </label>
          
          {settings.hasLuggage && (
            <div className="mt-2 ml-6">
              <label className="block text-xs text-muted mb-1">Размер багажа</label>
              <select
                value={settings.luggageSize}
                onChange={(e) => handleSelectChange("luggageSize", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-line bg-panel text-white text-sm"
              >
                <option value="small">Маленький (+5%)</option>
                <option value="medium">Средний (+12%)</option>
                <option value="large">Большой (+25%)</option>
              </select>
            </div>
          )}
        </div>

        {/* Доступ для инвалидов */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-white">
            <input
              type="checkbox"
              checked={settings.needWheelchairAccess}
              onChange={(e) => handleToggle("needWheelchairAccess", e.target.checked)}
              className="w-4 h-4 rounded border-line bg-panel text-neon-cyan focus:ring-neon-cyan focus:ring-2"
            />
            <span>♿ Доступ для инвалидной коляски (+80%)</span>
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!inModal && (
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>👥</span>
          Настройки пассажирской перевозки
        </h3>
      )}
      
      {/* Комфорт */}
      <div className="bg-panel/60 backdrop-blur-xl border border-line/20 rounded-xl p-4">
        <label className="block text-sm font-medium text-muted mb-3">Класс комфорта</label>
        <div className="flex justify-center">
          <div className="inline-flex gap-1 rounded-xl border border-neon-cyan/20 bg-panel/60 p-1">
            {(["economy", "comfort", "business"] as const).map((comfort) => (
              <button
                key={comfort}
                onClick={() => handleSelectChange("comfort", comfort)}
                className={`rounded-lg px-4 py-2 text-sm font-bold transition-all duration-300 ${
                  settings.comfort === comfort
                    ? "bg-gradient-to-r from-neon-cyan to-neon-purple text-white shadow-lg neon-glow"
                    : "text-muted hover:text-neon-cyan hover:bg-neon-cyan/10"
                }`}
              >
                {comfort === "economy" ? "Эконом" : 
                 comfort === "comfort" ? "Комфорт" : "Бизнес"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Детское кресло */}
      <div className="bg-panel/60 backdrop-blur-xl border border-line/20 rounded-xl p-4">
        <label className="flex items-center gap-4 text-base font-medium text-white cursor-pointer group">
          <div className="relative">
            <input
              type="checkbox"
              checked={settings.needChildSeat}
              onChange={(e) => handleToggle("needChildSeat", e.target.checked)}
              className="sr-only"
            />
            <div className={`w-6 h-6 rounded-lg border-2 transition-all duration-300 flex items-center justify-center ${
              settings.needChildSeat
                ? "border-neon-cyan bg-neon-cyan shadow-lg neon-glow"
                : "border-line bg-panel group-hover:border-neon-cyan/50"
            }`}>
              {settings.needChildSeat && (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl">🪑</span>
            <div>
              <div className="font-semibold">Детское кресло</div>
              <div className="text-sm text-neon-cyan font-medium">+150₽</div>
            </div>
          </div>
        </label>
      </div>

      {/* Багаж */}
      <div className="bg-panel/60 backdrop-blur-xl border border-line/20 rounded-xl p-4">
        <label className="flex items-center gap-4 text-base font-medium text-white cursor-pointer group mb-3">
          <div className="relative">
            <input
              type="checkbox"
              checked={settings.hasLuggage}
              onChange={(e) => {
                handleToggle("hasLuggage", e.target.checked);
                if (!e.target.checked) {
                  handleSelectChange("luggageSize", "small");
                }
              }}
              className="sr-only"
            />
            <div className={`w-6 h-6 rounded-lg border-2 transition-all duration-300 flex items-center justify-center ${
              settings.hasLuggage
                ? "border-neon-cyan bg-neon-cyan shadow-lg neon-glow"
                : "border-line bg-panel group-hover:border-neon-cyan/50"
            }`}>
              {settings.hasLuggage && (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl">🧳</span>
            <div>
              <div className="font-semibold">Багаж</div>
              <div className="text-sm text-muted">Выберите размер</div>
            </div>
          </div>
        </label>
        
        {settings.hasLuggage && (
          <div>
            <label className="block text-sm text-muted mb-2">Размер багажа</label>
            <div className="grid grid-cols-3 gap-3">
              {([
                { value: "small", label: "Маленький", price: "+5%", desc: "Ручная кладь" },
                { value: "medium", label: "Средний", price: "+12%", desc: "Чемодан" },
                { value: "large", label: "Большой", price: "+25%", desc: "Несколько чемоданов" }
              ] as const).map(({ value, label, price, desc }) => (
                <button
                  key={value}
                  onClick={() => handleSelectChange("luggageSize", value)}
                  className={`p-3 rounded-lg border transition-all ${
                    settings.luggageSize === value
                      ? "border-neon-cyan bg-neon-cyan/20 text-neon-cyan"
                      : "border-line bg-panel/60 text-muted hover:border-neon-cyan/50 hover:text-white"
                  }`}
                >
                  <div className="text-center">
                    <div className="font-bold text-sm">{label}</div>
                    <div className="text-xs mt-1 opacity-80">{price}</div>
                    <div className="text-xs mt-1 opacity-60">{desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Доступ для инвалидов */}
      <div className="bg-panel/60 backdrop-blur-xl border border-line/20 rounded-xl p-4">
        <label className="flex items-center gap-4 text-base font-medium text-white cursor-pointer group">
          <div className="relative">
            <input
              type="checkbox"
              checked={settings.needWheelchairAccess}
              onChange={(e) => handleToggle("needWheelchairAccess", e.target.checked)}
              className="sr-only"
            />
            <div className={`w-6 h-6 rounded-lg border-2 transition-all duration-300 flex items-center justify-center ${
              settings.needWheelchairAccess
                ? "border-neon-cyan bg-neon-cyan shadow-lg neon-glow"
                : "border-line bg-panel group-hover:border-neon-cyan/50"
            }`}>
              {settings.needWheelchairAccess && (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl">♿</span>
            <div>
              <div className="font-semibold">Доступ для инвалидной коляски</div>
              <div className="text-sm text-neon-cyan font-medium">+80%</div>
            </div>
          </div>
        </label>
      </div>
    </div>
  );
}