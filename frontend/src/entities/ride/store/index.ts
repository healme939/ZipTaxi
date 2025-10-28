// AI:DOC-REF CONTEXT#stores DECISIONS#zustand-2024-12-19 RULES#store-structure
import type { Order } from "@entities/order/model";
import { create } from "zustand";

import { DeliveryRideSettings,PassengerRideSettings, RideSettings, RideType } from "../model";

/** Точка на карте */
export type Pt = { lon: number; lat: number };

/** Тарифы — числа простые, их легко менять */
export type Tariff = "economy" | "comfort" | "business";

type State = {
  fromPoint?: Pt;     // координаты «Откуда»
  toPoint?: Pt;       // координаты «Куда»
  fromLabel: string;  // подпись в поле
  toLabel: string;
  tariff: Tariff;
  surge: number;
  distance?: number;  // м
  duration?: number;  // сек
  price?: number;     // ₽
  loading: boolean;
  
  // Новые поля для типов заказов
  rideType: RideType;
  rideSettings: RideSettings;
  
  // Поля для заказов
  currentOrder: Order | null;
  orderError: string | null;
  isSearchingDriver: boolean;
  showRideInfo: boolean;
  
  // Режим выбора на карте
  isSelectingOnMap: boolean;
  selectingFor: "from" | "to" | null;
  
  setFrom: (label: string, pt?: Pt) => void;
  setTo: (label: string, pt?: Pt) => void;
  clearFrom: () => void;
  clearTo: () => void;
  setTariff: (t: Tariff) => void;
  setCalc: (distance?: number, duration?: number, price?: number) => void;
  setLoading: (v: boolean) => void;
  swap: () => void;
  
  // Новые методы для управления типами заказов
  setRideType: (type: RideType) => void;
  updatePassengerSettings: (settings: Partial<PassengerRideSettings>) => void;
  updateDeliverySettings: (settings: Partial<DeliveryRideSettings>) => void;
  resetRideSettings: () => void;
  
  // Методы для работы с заказами
  setCurrentOrder: (order: Order | null) => void;
  setOrderError: (error: string | null) => void;
  clearOrder: () => void;
  setSearchingDriver: (searching: boolean) => void;
  setShowRideInfo: (show: boolean) => void;
  
  // Методы для работы с режимом выбора на карте
  startSelectingOnMap: (field: "from" | "to") => void;
  stopSelectingOnMap: () => void;
  setSelectedCityForMap: (settlement: string) => void;
};

export const useRideStore = create<State>((set, get) => ({
  fromLabel: "", toLabel: "", tariff: "economy", surge: 1, loading: false,
  
  // Начальные настройки для пассажирских перевозок
  rideType: "passenger",
  rideSettings: {
    type: "passenger",
    passenger: {
      comfort: "economy",
      hasLuggage: false,
      luggageSize: "small",
      needChildSeat: false,
      needWheelchairAccess: false,
    }
  },
  
  // Начальные значения для заказов
  currentOrder: null,
  orderError: null,
  isSearchingDriver: false,
  showRideInfo: false,
  
  // Начальные значения для режима выбора на карте
  isSelectingOnMap: false,
  selectingFor: null,
  
  setFrom: (label, pt) => {
    set({ fromLabel: label, fromPoint: pt });
  },
  setTo:   (label, pt) => {
    set({ toLabel:   label, toPoint:   pt });
  },
  clearFrom: () => {
    set({ fromLabel: "", fromPoint: undefined });
  },
  clearTo: () => {
    set({ toLabel: "", toPoint: undefined });
  },
  setTariff: (t) => {
    set({ tariff: t });
    // Обновляем комфорт в настройках пассажира
    const { rideSettings } = get();
    if (rideSettings.passenger) {
      set({
        rideSettings: {
          ...rideSettings,
          passenger: { ...rideSettings.passenger, comfort: t }
        }
      });
    }
  },
  setCalc: (distance, duration, price) => {
    set({ distance, duration, price });
  },
  setLoading: (v) => set({ loading: v }),
  swap: () => {
    const { fromLabel, toLabel, fromPoint, toPoint } = get();
    set({ fromLabel: toLabel, toLabel: fromLabel, fromPoint: toPoint, toPoint: fromPoint });
  },
  
  // Новые методы для управления типами заказов
  setRideType: (type) => {
    set({ rideType: type });
    
    // Сбрасываем настройки при смене типа
    get().resetRideSettings();
  },
  
  updatePassengerSettings: (settings) => {
    const { rideSettings } = get();
    if (rideSettings.passenger) {
      set({
        rideSettings: {
          ...rideSettings,
          passenger: { ...rideSettings.passenger, ...settings }
        }
      });
    }
  },

  updateDeliverySettings: (settings: Partial<DeliveryRideSettings>) => {
    const { rideSettings } = get();
    if (rideSettings.delivery) {
      set({
        rideSettings: {
          ...rideSettings,
          delivery: { ...rideSettings.delivery, ...settings }
        }
      });
    }
  },
  
  resetRideSettings: () => {
    const { rideType } = get();
    
    if (rideType === "passenger") {
      set({
        rideSettings: {
          type: "passenger",
          passenger: {
            comfort: "economy",
            hasLuggage: false,
            luggageSize: "small",
            needChildSeat: false,
            needWheelchairAccess: false,
          }
        }
      });
    } else if (rideType === "delivery") {
      set({
        rideSettings: {
          type: "delivery",
          delivery: {
            deliveryType: "pickup_and_deliver",
            deliveryInstructions: ""
          }
        }
      });
    }
    // TODO: Добавить настройки для других типов заказов
  },
  
  // Методы для работы с заказами
  setCurrentOrder: (order) => {
    set({ currentOrder: order });
  },
  
  setOrderError: (error) => {
    set({ orderError: error });
  },
  
  clearOrder: () => {
    set({ 
      currentOrder: null, 
      orderError: null,
      isSearchingDriver: false,
      showRideInfo: false
    });
  },
  
  setSearchingDriver: (searching) => {
    set({ isSearchingDriver: searching });
  },
  
  setShowRideInfo: (show) => {
    set({ showRideInfo: show });
  },
  
  // Методы для работы с режимом выбора на карте
  startSelectingOnMap: (field: "from" | "to") => {
    set({ isSelectingOnMap: true, selectingFor: field });
  },
  
  stopSelectingOnMap: () => {
    set({ isSelectingOnMap: false, selectingFor: null });
  },
  
  setSelectedCityForMap: (settlement: string) => {
    set({ fromLabel: settlement });
  },
}));
