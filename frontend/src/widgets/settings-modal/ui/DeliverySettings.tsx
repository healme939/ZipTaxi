"use client";
import { DeliveryRideSettings } from "@entities/ride/model";
import { useRideStore } from "@entities/ride/store";

type DeliverySettingsProps = {
  compact?: boolean;
  inModal?: boolean;
};

export default function DeliverySettings({ compact = false, inModal = false }: DeliverySettingsProps) {
  const { rideSettings, updateDeliverySettings } = useRideStore();
  const settings = rideSettings.delivery;

  if (!settings) return null;

  const handleSelectChange = (key: keyof DeliveryRideSettings, value: string) => {
    updateDeliverySettings({ [key]: value } as any);
  };

  const handleTextChange = (key: keyof DeliveryRideSettings, value: string) => {
    updateDeliverySettings({ [key]: value } as any);
  };

  if (compact) {
    return (
      <div className="space-y-3">
        {/* Тип доставки */}
        <div>
          <label className="block text-sm font-medium text-muted mb-2">Тип доставки</label>
          <div className="flex gap-2">
            {([
              { value: "pickup_and_deliver", label: "Забрать и привезти", price: "+10%" },
              { value: "buy_and_deliver", label: "Купить и привезти", price: "+30%" }
            ] as const).map(({ value, label, price }) => (
              <button
                key={value}
                onClick={() => handleSelectChange("deliveryType", value)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  settings.deliveryType === value
                    ? "bg-neon-cyan text-white"
                    : "bg-panel/60 text-muted hover:text-white"
                }`}
              >
                {label} ({price})
              </button>
            ))}
          </div>
        </div>

        {/* Инструкции по доставке */}
        <div>
          <label className="block text-sm font-medium text-muted mb-2">Инструкции</label>
          <textarea
            value={settings.deliveryInstructions || ""}
            onChange={(e) => handleTextChange("deliveryInstructions", e.target.value)}
            placeholder="Дополнительные инструкции по доставке..."
            className="w-full px-3 py-2 rounded-lg border border-line bg-panel text-white text-sm resize-none"
            rows={2}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!inModal && (
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>🚚</span>
          Настройки доставки
        </h3>
      )}
      
      {/* Тип доставки */}
      <div className="bg-panel/60 backdrop-blur-xl border border-line/20 rounded-xl p-4">
        <label className="block text-sm font-medium text-muted mb-3">Тип доставки</label>
        <div className="grid grid-cols-1 gap-3">
          {([
            { 
              value: "pickup_and_deliver", 
              label: "Забрать и привезти", 
              price: "+10%", 
              desc: "Забрать товар и доставить по адресу",
              icon: "📦"
            },
            { 
              value: "buy_and_deliver", 
              label: "Купить и привезти", 
              price: "+30%", 
              desc: "Купить товары и доставить по адресу",
              icon: "🛒"
            }
          ] as const).map(({ value, label, price, desc, icon }) => (
            <button
              key={value}
              onClick={() => handleSelectChange("deliveryType", value)}
              className={`p-4 rounded-lg border transition-all ${
                settings.deliveryType === value
                  ? "border-neon-cyan bg-neon-cyan/20 text-neon-cyan"
                  : "border-line bg-panel/60 text-muted hover:border-neon-cyan/50 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{icon}</span>
                <div className="text-left">
                  <div className="font-bold text-sm">{label}</div>
                  <div className="text-xs mt-1 opacity-80">{desc}</div>
                  <div className="text-xs mt-1 font-medium text-neon-cyan">{price}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Инструкции по доставке */}
      <div className="bg-panel/60 backdrop-blur-xl border border-line/20 rounded-xl p-4">
        <label className="block text-sm font-medium text-muted mb-2">Инструкции по доставке</label>
        <textarea
          value={settings.deliveryInstructions || ""}
          onChange={(e) => handleTextChange("deliveryInstructions", e.target.value)}
          placeholder="Дополнительные инструкции по доставке (например, что именно купить, где забрать, особенности доставки)..."
          className="w-full px-4 py-3 rounded-lg border border-line bg-panel text-white text-sm resize-none"
          rows={3}
        />
      </div>
    </div>
  );
}