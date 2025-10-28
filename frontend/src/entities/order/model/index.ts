/**
 * Типы данных для системы заказов
 */

import type { RideSettings } from "@entities/ride/model";

export type Zone = {
  id: string;
  name: string;
  polygon: { lat: number; lng: number }[];
};

export type CityZones = {
  city: string;
  zones: Zone[];
};

// Тип для ответа от backend (API)
export type BackendOrder = {
  id: string;
  userId: string;
  driverId: string | null;
  fromAddress: string;
  fromPoint: { lat: number; lng: number };
  toAddress: string;
  toPoint: { lat: number; lng: number };
  distance: number;
  duration: number;
  price: number;
  status: "PENDING" | "ACCEPTED" | "STARTED" | "COMPLETED" | "CANCELLED";
  orderType: "PASSENGER" | "CARGO" | "DELIVERY" | "SCHEDULED";
  settings: RideSettings;
  comment?: string;
  createdAt: string;
  updatedAt: string;
  acceptedAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
};

export type Order = {
  id: string;
  userId: string;
  driverId: string | null;
  fromAddress: string;
  fromPoint: { lat: number; lng: number };
  toAddress: string;
  toPoint: { lat: number; lng: number };
  distance: number;
  duration: number;
  price: number;
  status: "PENDING" | "ACCEPTED" | "STARTED" | "COMPLETED" | "CANCELLED";
  orderType: "PASSENGER" | "CARGO" | "DELIVERY" | "SCHEDULED";
  settings: RideSettings;
  comment?: string;
  createdAt: string;
  updatedAt: string;
  acceptedAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  
  // Дополнительные поля для UI (вычисляемые)
  city?: string;
  zoneId?: string;
  zoneName?: string;
};

export type Driver = {
  id: string;
  name: string;
  phone: string;
  location: { lat: number; lon: number };
  status: "OFFLINE" | "ONLINE" | "BUSY";
  carModel?: string;
  carColor?: string;
  carNumber?: string;
  
  // Дополнительные поля для UI
  city?: string;
  lat?: number;  // Добавлено для совместимости
  lng?: number;  // Добавлено для совместимости
};

export type OrderFilters = {
  fareClass?: "economy" | "comfort" | "business";
  payment?: "cash" | "card";
  search?: string;
};

export type ViewMode = "all" | "zones";

export type GpsStatus = "loading" | "ok" | "denied" | "unavailable";

export type CreateOrderRequest = {
  userId: string;
  fromAddress: string;
  fromPoint: { lat: number; lng: number };
  toAddress: string;
  toPoint: { lat: number; lng: number };
  orderType: "PASSENGER" | "CARGO" | "DELIVERY" | "SCHEDULED";
  settings?: RideSettings;
  comment?: string;
};

