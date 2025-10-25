/**
 * Типы данных для системы заказов
 */

export type Zone = {
  id: string;
  name: string;
  polygon: { lat: number; lng: number }[];
};

export type CityZones = {
  city: string;
  zones: Zone[];
};

export type Order = {
  id: string;
  city?: string;
  pickup: {
    address: string;
    lat: number;
    lng: number;
  };
  dropoff: {
    address: string;
    lat: number;
    lng: number;
  };
  payment: "cash" | "card";
  fareClass: "economy" | "comfort" | "business";
  price: number;
  distance: number;
  duration: number;
  comment?: string;
  note?: string;
  zoneId?: string;
  zoneName?: string;
  createdAt: string;
  status: "active" | "taken" | "cancelled" | "completed";
};

export type Driver = {
  id: string;
  city: string;
  lat?: number;
  lng?: number;
  name: string;
  phone: string;
};

export type OrderFilters = {
  fareClass?: "economy" | "comfort" | "business";
  payment?: "cash" | "card";
  search?: string;
};

export type ViewMode = "all" | "zones";

export type GpsStatus = "loading" | "ok" | "denied" | "unavailable";
