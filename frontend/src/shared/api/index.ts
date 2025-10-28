// AI:DOC-REF CONTEXT#api DECISIONS#api-client-2024-12-19 RULES#api-structure
// API клиент для работы с backend
import type { RideSettings } from "@entities/ride/model";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  message?: string;
}

export interface Order {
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
  status: 'PENDING' | 'ACCEPTED' | 'STARTED' | 'COMPLETED' | 'CANCELLED';
  orderType: 'PASSENGER' | 'CARGO' | 'DELIVERY' | 'SCHEDULED';
  settings: RideSettings;
  comment?: string;
  createdAt: string;
  updatedAt: string;
  acceptedAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  location: { lat: number; lon: number };
  status: 'OFFLINE' | 'ONLINE' | 'BUSY';
  carModel?: string;
  carColor?: string;
  carNumber?: string;
}

export interface CreateOrderRequest {
  userId: string;
  driverId?: string;
  fromAddress: string;
  fromPoint: { lat: number; lng: number };
  toAddress: string;
  toPoint: { lat: number; lng: number };
  distance?: number;
  duration?: number;
  price: number;
  orderType?: 'PASSENGER' | 'CARGO' | 'DELIVERY' | 'SCHEDULED';
  settings?: RideSettings;
  comment?: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseUrl}${endpoint}`;
      console.log(`🌐 API Request: ${options.method || 'GET'} ${url}`);
      
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      console.log(`📡 API Response: ${response.status} ${response.statusText}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ API Error: ${response.status} - ${errorText}`);
        return {
          data: null,
          error: `HTTP ${response.status}: ${response.statusText}`,
          message: errorText,
        };
      }

      const data = await response.json();
      console.log(`✅ API Success:`, data);
      
      return { data, error: null };
    } catch (error) {
      console.error(`💥 API Request failed:`, error);
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Orders API
  async getOrders(): Promise<ApiResponse<Order[]>> {
    return this.request<Order[]>('/orders');
  }

  async getOrder(id: string): Promise<ApiResponse<Order>> {
    return this.request<Order>(`/orders/${id}`);
  }

  async createOrder(order: CreateOrderRequest): Promise<ApiResponse<Order>> {
    return this.request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  }

  async acceptOrder(id: string, driverId: string): Promise<ApiResponse<Order>> {
    return this.request<Order>(`/orders/${id}/accept`, {
      method: 'PATCH',
      body: JSON.stringify({ driverId }),
    });
  }

  async startOrder(id: string): Promise<ApiResponse<Order>> {
    return this.request<Order>(`/orders/${id}/start`, {
      method: 'PATCH',
    });
  }

  async completeOrder(id: string): Promise<ApiResponse<Order>> {
    return this.request<Order>(`/orders/${id}/complete`, {
      method: 'PATCH',
    });
  }

  async cancelOrder(id: string): Promise<ApiResponse<Order>> {
    return this.request<Order>(`/orders/${id}/cancel`, {
      method: 'PATCH',
    });
  }

  // Drivers API
  async getDrivers(): Promise<ApiResponse<Driver[]>> {
    return this.request<Driver[]>('/drivers');
  }

  async getActiveDrivers(): Promise<ApiResponse<Driver[]>> {
    return this.request<Driver[]>('/drivers/active');
  }

  async getDriver(id: string): Promise<ApiResponse<Driver>> {
    return this.request<Driver>(`/drivers/${id}`);
  }

  async updateDriverLocation(id: string, lat: number, lon: number): Promise<ApiResponse<Driver>> {
    return this.request<Driver>(`/drivers/${id}/location`, {
      method: 'PATCH',
      body: JSON.stringify({ lat, lon }),
    });
  }

  // Health check
  async healthCheck(): Promise<ApiResponse<{ status: string }>> {
    return this.request<{ status: string }>('/health');
  }
}

// Экспортируем готовый клиент
export const api = new ApiClient(API_BASE_URL);

// Утилиты для работы с API
export const apiUtils = {
  // Проверка соединения с backend
  async checkConnection(): Promise<boolean> {
    try {
      const response = await api.healthCheck();
      return !response.error;
    } catch {
      return false;
    }
  },

  // Создание заказа с автоматическим расчетом цены
  async createOrderWithPrice(
    fromPoint: { lat: number; lng: number },
    toPoint: { lat: number; lng: number },
    fromAddress: string,
    toAddress: string,
    orderType: 'PASSENGER' | 'CARGO' | 'DELIVERY' | 'SCHEDULED' = 'PASSENGER',
    settings: RideSettings = {} as RideSettings,
    comment?: string
  ): Promise<ApiResponse<Order>> {
    // Генерируем временный userId (в реальном приложении это будет из auth)
    const userId = `user_${Date.now()}`;
    
    // Рассчитываем расстояние и время (упрощенно)
    const distance = calculateDistance(fromPoint.lat, fromPoint.lng, toPoint.lat, toPoint.lng);
    const duration = Math.round(distance / 1000 * 2 * 60); // Примерно 2 минуты на км
    
    // Рассчитываем цену (упрощенно)
    const price = calculatePrice(distance, duration, orderType, settings);
    
    return api.createOrder({
      userId,
      fromAddress,
      fromPoint,
      toAddress,
      toPoint,
      distance,
      duration,
      price,
      orderType,
      settings,
      comment,
    });
  },
};

// Утилиты для расчетов
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000; // Радиус Земли в метрах
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function calculatePrice(
  distance: number,
  duration: number,
  orderType: string,
  settings: any
): number {
  const basePrices = {
    PASSENGER: { base: 90, perKm: 17, perMin: 4, min: 129 },
    CARGO: { base: 150, perKm: 25, perMin: 6, min: 200 },
    DELIVERY: { base: 120, perKm: 20, perMin: 5, min: 150 },
    SCHEDULED: { base: 200, perKm: 30, perMin: 8, min: 300 },
  };

  const config = basePrices[orderType as keyof typeof basePrices] || basePrices.PASSENGER;
  const km = distance / 1000;
  const min = duration / 60;
  
  let price = config.base + config.perKm * km + config.perMin * min;
  
  // Дополнительные настройки
  if (settings.comfort === 'comfort') price *= 1.3;
  if (settings.comfort === 'business') price *= 1.8;
  if (settings.childSeat) price += 100;
  if (settings.luggage) price += 50;
  if (settings.wheelchairAccess) price += 200;
  
  return Math.max(Math.round(price), config.min);
}
