// AI:DOC-REF CONTEXT#stores DECISIONS#zustand-2024-12-19 RULES#store-structure
import { create } from "zustand";
import { RideSettings, RideType, PassengerRideSettings } from "@/types/ride";
import { Order } from "@/lib/api";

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
    console.log("📍 Store: setFrom вызван:", { label, pt });
    set({ fromLabel: label, fromPoint: pt });
  },
  setTo:   (label, pt) => {
    console.log("🎯 Store: setTo вызван:", { label, pt });
    set({ toLabel:   label, toPoint:   pt });
  },
  clearFrom: () => {
    console.log("🗑️ Store: clearFrom вызван");
    set({ fromLabel: "", fromPoint: undefined });
  },
  clearTo: () => {
    console.log("🗑️ Store: clearTo вызван");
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
    console.log("📊 Store: setCalc вызван с параметрами:", { distance, duration, price });
    set({ distance, duration, price });
  },
  setLoading: (v) => set({ loading: v }),
  swap: () => {
    const { fromLabel, toLabel, fromPoint, toPoint } = get();
    set({ fromLabel: toLabel, toLabel: fromLabel, fromPoint: toPoint, toPoint: fromPoint });
  },
  
  // Новые методы для управления типами заказов
  setRideType: (type) => {
    console.log("🚗 Store: setRideType вызван:", type);
    set({ rideType: type });
    
    // Сбрасываем настройки при смене типа
    get().resetRideSettings();
  },
  
  updatePassengerSettings: (settings) => {
    console.log("👥 Store: updatePassengerSettings вызван:", settings);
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
  
  resetRideSettings: () => {
    console.log("🔄 Store: resetRideSettings вызван");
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
    console.log("📦 Store: setCurrentOrder вызван:", order);
    set({ currentOrder: order });
  },
  
  setOrderError: (error) => {
    console.log("❌ Store: setOrderError вызван:", error);
    set({ orderError: error });
  },
  
  clearOrder: () => {
    console.log("🗑️ Store: clearOrder вызван");
    set({ 
      currentOrder: null, 
      orderError: null,
      isSearchingDriver: false,
      showRideInfo: false
    });
  },
  
  setSearchingDriver: (searching) => {
    console.log("🔍 Store: setSearchingDriver вызван:", searching);
    set({ isSearchingDriver: searching });
  },
  
  setShowRideInfo: (show) => {
    console.log("📊 Store: setShowRideInfo вызван:", show);
    set({ showRideInfo: show });
  },
  
  // Методы для работы с режимом выбора на карте
  startSelectingOnMap: (field: "from" | "to") => {
    console.log("🗺️ Store: startSelectingOnMap вызван для:", field);
    set({ isSelectingOnMap: true, selectingFor: field });
  },
  
  stopSelectingOnMap: () => {
    console.log("🗺️ Store: stopSelectingOnMap вызван");
    set({ isSelectingOnMap: false, selectingFor: null });
  },
  
  setSelectedCityForMap: (settlement: string) => {
    console.log("🏘️ Store: setSelectedCityForMap вызван с settlement:", settlement);
    set({ fromLabel: settlement });
  },
}));
