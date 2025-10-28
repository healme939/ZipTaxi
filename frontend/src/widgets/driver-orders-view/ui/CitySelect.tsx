"use client";
import type { Driver } from "@entities/order/model";

type CitySelectProps = {
  driver: Driver;
  canChangeCity?: boolean;
  onCityChange?: (city: string) => void;
};

export default function CitySelect({ driver, canChangeCity = false, onCityChange }: CitySelectProps) {
  // Список доступных городов (можно расширить)
  const availableCities = [
    "Москва",
    "Санкт-Петербург", 
    "Белово",
    "Кемерово",
    "Новосибирск"
  ];

  if (!canChangeCity) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted">Город:</span>
        <span className="text-base font-medium">{driver.city}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted">Город:</span>
      <select
        value={driver.city}
        onChange={(e) => onCityChange?.(e.target.value)}
        className="bg-panel/80 border border-line rounded-lg px-3 py-2 text-base focus:border-neon-cyan focus:outline-none"
      >
        {availableCities.map(city => (
          <option key={city} value={city}>{city}</option>
        ))}
      </select>
    </div>
  );
}
