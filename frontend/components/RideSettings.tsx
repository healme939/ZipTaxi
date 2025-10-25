"use client";
import { useRideStore } from "@/store/useRideStore";
import PassengerSettings from "@/components/PassengerSettings";
import DeliverySettings from "@/components/DeliverySettings";

type RideSettingsProps = {
  inModal?: boolean;
};

export default function RideSettings({ inModal = false }: RideSettingsProps) {
  const { rideType } = useRideStore();

  switch (rideType) {
    case "passenger":
      return <PassengerSettings inModal={inModal} />;
    case "delivery":
      return <DeliverySettings inModal={inModal} />;
    case "cargo":
      return (
        <div className="bg-panel/60 backdrop-blur-xl border border-line rounded-xl p-6">
          {!inModal && (
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span>📦</span>
              Настройки грузоперевозки
            </h3>
          )}
          <p className="text-muted">Настройки грузоперевозок будут добавлены позже</p>
        </div>
      );
    case "scheduled":
      return (
        <div className="bg-panel/60 backdrop-blur-xl border border-line rounded-xl p-6">
          {!inModal && (
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span>⏰</span>
              Настройки предварительного заказа
            </h3>
          )}
          <p className="text-muted">Настройки предварительных заказов будут добавлены позже</p>
        </div>
      );
    default:
      return null;
  }
}
