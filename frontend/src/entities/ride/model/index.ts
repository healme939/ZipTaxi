/** Типы заказов такси */
export type RideType = "passenger" | "cargo" | "delivery" | "scheduled";

/** Настройки для перевозки пассажиров */
export interface PassengerRideSettings {
  comfort: "economy" | "comfort" | "business";
  hasLuggage: boolean;
  luggageSize: "small" | "medium" | "large"; // размер багажа
  needChildSeat: boolean; // детское кресло
  needWheelchairAccess: boolean; // доступ для инвалидной коляски
}

/** Настройки для грузоперевозок */
export interface CargoRideSettings {
  cargoType: "furniture" | "appliances" | "boxes" | "other";
  cargoWeight: number; // кг
  needLoadingHelp: boolean; // помощь с погрузкой
  needUnloadingHelp: boolean; // помощь с разгрузкой
  isFragile: boolean; // хрупкий груз
}

/** Настройки для доставки */
export interface DeliveryRideSettings {
  deliveryType: "buy_and_deliver" | "pickup_and_deliver"; // купить+привезти или забрать+привезти
  deliveryInstructions?: string; // инструкции по доставке
}

/** Настройки для предварительного заказа */
export interface ScheduledRideSettings {
  scheduledTime: Date;
  isRecurring: boolean; // повторяющийся заказ
  recurringDays?: number[]; // дни недели (0-6)
  reminderMinutes: number; // напоминание за N минут
}

/** Общие настройки заказа */
export interface RideSettings {
  type: RideType;
  passenger?: PassengerRideSettings;
  cargo?: CargoRideSettings;
  delivery?: DeliveryRideSettings;
  scheduled?: ScheduledRideSettings;
}

/** Полный заказ такси */
export interface TaxiRide {
  id: string;
  from: { address: string; lat: number; lng: number };
  to: { address: string; lat: number; lng: number };
  settings: RideSettings;
  estimatedPrice: number;
  estimatedDistance: number; // м
  estimatedDuration: number; // сек
  createdAt: Date;
  status: "pending" | "confirmed" | "in_progress" | "completed" | "cancelled";
}

