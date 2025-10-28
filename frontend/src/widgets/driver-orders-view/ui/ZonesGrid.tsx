"use client";
import type { CityZones, Zone } from "@entities/order/model";

type ZonesGridProps = {
  zones: CityZones;
  orderCounts: Record<string, number>;
  onZoneSelect: (zoneId: string) => void;
};

export default function ZonesGrid({ zones, orderCounts, onZoneSelect }: ZonesGridProps) {
  if (!zones || zones.zones.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-muted">Нет доступных зон</div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {zones.zones.map((zone) => {
        const count = orderCounts[zone.id] || 0;
        
        return (
          <button
            key={zone.id}
            onClick={() => onZoneSelect(zone.id)}
            className="bg-panel/80 backdrop-blur-xl border border-line rounded-xl p-4 hover:border-neon-cyan/30 transition-colors text-left group"
          >
            <div className="flex flex-col items-center text-center">
              <div className="text-2xl mb-2">📍</div>
              <div className="font-medium text-base mb-1 group-hover:text-neon-cyan transition-colors">
                {zone.name}
              </div>
              <div className="text-sm text-muted">
                {count === 0 ? (
                  <span className="text-gray-500">Нет заказов</span>
                ) : (
                  <span className="text-neon-cyan font-medium">
                    {count} {count === 1 ? 'заказ' : count < 5 ? 'заказа' : 'заказов'}
                  </span>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
