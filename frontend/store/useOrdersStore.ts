// AI:DOC-REF CONTEXT#stores DECISIONS#zustand-2024-12-19 RULES#store-structure
import { create } from "zustand";
import { Order, CityZones, Driver, OrderFilters, ViewMode, GpsStatus } from "@/types/orders";
import { haversineDistance, pointInPolygon } from "@/lib/geo";

type OrdersState = {
  // Данные
  orders: Order[];
  zones: CityZones | null;
  driver: Driver | null;
  
  // Состояние
  loading: boolean;
  error: string | null;
  gpsStatus: GpsStatus;
  viewMode: ViewMode;
  selectedZoneId: string | null;
  filters: OrderFilters;
  
  // Кэш расстояний
  distanceCache: Map<string, number>;
  
  // Действия
  setDriver: (driver: Driver) => void;
  setOrders: (orders: Order[]) => void;
  setZones: (zones: CityZones) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setGpsStatus: (status: GpsStatus) => void;
  setViewMode: (mode: ViewMode) => void;
  setSelectedZoneId: (zoneId: string | null) => void;
  setFilters: (filters: Partial<OrderFilters>) => void;
  
  // Вычисления
  getFilteredOrders: () => Order[];
  getOrdersByZone: (zoneId: string) => Order[];
  getZoneOrderCounts: () => Record<string, number>;
  getDistanceToOrder: (orderId: string) => number | null;
  
  // Обновления
  addOrder: (order: Order) => void;
  removeOrder: (orderId: string) => void;
  updateOrder: (orderId: string, updates: Partial<Order>) => void;
  
  // Инициализация
  initialize: () => Promise<void>;
  refreshOrders: () => Promise<void>;
};

export const useOrdersStore = create<OrdersState>((set, get) => ({
  // Начальное состояние
  orders: [],
  zones: null,
  driver: null,
  loading: false,
  error: null,
  gpsStatus: "loading",
  viewMode: "all",
  selectedZoneId: null,
  filters: {},
  distanceCache: new Map(),

  // Базовые действия
  setDriver: (driver) => set({ driver }),
  setOrders: (orders) => set({ orders }),
  setZones: (zones) => set({ zones }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setGpsStatus: (gpsStatus) => set({ gpsStatus }),
  setViewMode: (viewMode) => set({ viewMode, selectedZoneId: null }),
  setSelectedZoneId: (selectedZoneId) => set({ selectedZoneId }),
  setFilters: (newFilters) => set((state) => ({ 
    filters: { ...state.filters, ...newFilters } 
  })),

  // Получение отфильтрованных заказов
  getFilteredOrders: () => {
    const { orders, filters, driver, distanceCache } = get();
    
    console.log('🔍 Фильтрация заказов:', { 
      totalOrders: orders.length, 
      orders: orders.map(o => ({ id: o.id, status: o.status })),
      filters 
    });
    
    let filtered = orders.filter(order => order.status === "active");
    console.log('✅ Активные заказы после фильтрации по статусу:', filtered.length);
    
    // Фильтр по тарифу
    if (filters.fareClass) {
      filtered = filtered.filter(order => order.fareClass === filters.fareClass);
    }
    
    // Фильтр по способу оплаты
    if (filters.payment) {
      filtered = filtered.filter(order => order.payment === filters.payment);
    }
    
    // Фильтр по поиску
    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(order => 
        order.pickup.address.toLowerCase().includes(search) ||
        order.dropoff.address.toLowerCase().includes(search)
      );
    }
    
    // Сортировка по расстоянию
    if (driver?.lat && driver?.lng) {
      filtered.sort((a, b) => {
        const distA = get().getDistanceToOrder(a.id) || Infinity;
        const distB = get().getDistanceToOrder(b.id) || Infinity;
        return distA - distB;
      });
    }
    
    console.log('📋 Итоговые отфильтрованные заказы:', filtered.length);
    return filtered;
  },

  // Получение заказов по зоне
  getOrdersByZone: (zoneId) => {
    const { orders } = get();
    return orders.filter(order => order.zoneId === zoneId && order.status === "active");
  },

  // Подсчет заказов по зонам
  getZoneOrderCounts: () => {
    const { orders } = get();
    const counts: Record<string, number> = {};
    
    orders
      .filter(order => order.status === "active" && order.zoneId)
      .forEach(order => {
        counts[order.zoneId!] = (counts[order.zoneId!] || 0) + 1;
      });
    
    return counts;
  },

  // Получение расстояния до заказа
  getDistanceToOrder: (orderId) => {
    const { driver, distanceCache } = get();
    
    if (!driver?.lat || !driver?.lng) return null;
    
    const cacheKey = `${driver.lat},${driver.lng}-${orderId}`;
    
    if (distanceCache.has(cacheKey)) {
      return distanceCache.get(cacheKey)!;
    }
    
    const order = get().orders.find(o => o.id === orderId);
    if (!order) return null;
    
    const distance = haversineDistance(
      driver.lat, driver.lng,
      order.pickup.lat, order.pickup.lng
    );
    
    distanceCache.set(cacheKey, distance);
    return distance;
  },

  // Обновления заказов
  addOrder: (order) => set((state) => ({ 
    orders: [...state.orders, order] 
  })),
  
  removeOrder: (orderId) => set((state) => ({ 
    orders: state.orders.filter(o => o.id !== orderId) 
  })),
  
  updateOrder: (orderId, updates) => set((state) => ({
    orders: state.orders.map(o => 
      o.id === orderId ? { ...o, ...updates } : o
    )
  })),

  // Инициализация
  initialize: async () => {
    const { setLoading, setError, setGpsStatus, driver, loading } = get();
    
    // Предотвращаем повторную инициализацию
    if (loading) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Получаем геолокацию только если её нет
      if (navigator.geolocation && (!driver?.lat || !driver?.lng)) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { lat, lng } = position.coords;
            if (driver) {
              get().setDriver({ ...driver, lat, lng });
            }
            setGpsStatus("ok");
          },
          (error) => {
            console.error("GPS error:", error);
            setGpsStatus(error.code === 1 ? "denied" : "unavailable");
          },
          { enableHighAccuracy: false, timeout: 5000, maximumAge: 300000 }
        );
      } else if (!navigator.geolocation) {
        setGpsStatus("unavailable");
      }
      
      // Загружаем заказы
      await get().refreshOrders();
      
    } catch (error) {
      setError(error instanceof Error ? error.message : "Ошибка инициализации");
    } finally {
      setLoading(false);
    }
  },

  // Обновление заказов
  refreshOrders: async () => {
    const { driver, setOrders, setZones, setError } = get();
    
    if (!driver?.city) return;
    
    try {
      // Используем наш API клиент для загрузки заказов
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      
      // Загружаем заказы с нашего backend
      console.log('🔄 Загружаем заказы с API:', `${API_BASE_URL}/orders`);
      const ordersResponse = await fetch(`${API_BASE_URL}/orders`);
      if (ordersResponse.ok) {
        const backendOrders = await ordersResponse.json();
        console.log('📦 Получены заказы с backend:', backendOrders);
        
        // Преобразуем заказы из backend в формат frontend
        const orders: Order[] = backendOrders.map((order: any) => ({
          id: order.id,
          city: driver?.city || 'Белово', // Используем город водителя
          status: order.status === 'PENDING' ? 'active' : 
                 order.status === 'ACCEPTED' ? 'taken' : 
                 order.status === 'STARTED' ? 'taken' : 
                 order.status === 'COMPLETED' ? 'completed' : 'cancelled',
          pickup: {
            address: order.fromAddress,
            lat: order.fromPoint.lat,
            lng: order.fromPoint.lng
          },
          dropoff: {
            address: order.toAddress,
            lat: order.toPoint.lat,
            lng: order.toPoint.lng
          },
          fareClass: order.orderType === 'PASSENGER' ? 'economy' : 'comfort',
          payment: 'cash', // По умолчанию наличные
          price: order.price,
          distance: order.distance,
          duration: order.duration,
          comment: order.comment || '',
          note: order.comment || '', // Дублируем для совместимости
          createdAt: order.createdAt,
          zoneId: null, // Пока без зон
          zoneName: null
        }));
        
        console.log('✅ Преобразованные заказы для frontend:', orders);
        setOrders(orders);
      } else {
        throw new Error(`HTTP ${ordersResponse.status}: ${ordersResponse.statusText}`);
      }
      
      // Пока что зоны не загружаем (нет API для зон)
      // В будущем можно добавить загрузку зон
      
    } catch (error) {
      console.error('Ошибка загрузки заказов:', error);
      setError(error instanceof Error ? error.message : "Ошибка загрузки данных");
    }
  }
}));
