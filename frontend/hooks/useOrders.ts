import { useState, useCallback } from 'react';
import { api, apiUtils, Order, CreateOrderRequest } from '@/lib/api';

export interface UseOrdersReturn {
  orders: Order[];
  loading: boolean;
  error: string | null;
  createOrder: (order: CreateOrderRequest) => Promise<Order | null>;
  createOrderWithPrice: (
    fromPoint: { lat: number; lng: number },
    toPoint: { lat: number; lng: number },
    fromAddress: string,
    toAddress: string,
    orderType?: 'PASSENGER' | 'CARGO' | 'DELIVERY' | 'SCHEDULED',
    settings?: any,
    comment?: string
  ) => Promise<Order | null>;
  fetchOrders: () => Promise<void>;
  acceptOrder: (id: string, driverId: string) => Promise<boolean>;
  cancelOrder: (id: string) => Promise<boolean>;
  clearError: () => void;
}

export function useOrders(): UseOrdersReturn {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.getOrders();
      
      if (response.error) {
        setError(response.error);
        console.error('❌ Ошибка получения заказов:', response.error);
      } else if (response.data) {
        setOrders(response.data);
        console.log('✅ Заказы загружены:', response.data);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка';
      setError(errorMessage);
      console.error('💥 Ошибка при загрузке заказов:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createOrder = useCallback(async (order: CreateOrderRequest): Promise<Order | null> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Создаем заказ:', order);
      const response = await api.createOrder(order);
      
      if (response.error) {
        setError(response.error);
        console.error('❌ Ошибка создания заказа:', response.error);
        return null;
      } else if (response.data) {
        console.log('✅ Заказ создан:', response.data);
        // Обновляем список заказов
        await fetchOrders();
        return response.data;
      }
      
      return null;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка';
      setError(errorMessage);
      console.error('💥 Ошибка при создании заказа:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  const createOrderWithPrice = useCallback(async (
    fromPoint: { lat: number; lng: number },
    toPoint: { lat: number; lng: number },
    fromAddress: string,
    toAddress: string,
    orderType: 'PASSENGER' | 'CARGO' | 'DELIVERY' | 'SCHEDULED' = 'PASSENGER',
    settings: any = {},
    comment?: string
  ): Promise<Order | null> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Создаем заказ с расчетом цены:', {
        fromPoint,
        toPoint,
        fromAddress,
        toAddress,
        orderType,
        settings,
        comment
      });
      
      const response = await apiUtils.createOrderWithPrice(
        fromPoint,
        toPoint,
        fromAddress,
        toAddress,
        orderType,
        settings,
        comment
      );
      
      if (response.error) {
        setError(response.error);
        console.error('❌ Ошибка создания заказа:', response.error);
        return null;
      } else if (response.data) {
        console.log('✅ Заказ создан с расчетом цены:', response.data);
        // Обновляем список заказов
        await fetchOrders();
        return response.data;
      }
      
      return null;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка';
      setError(errorMessage);
      console.error('💥 Ошибка при создании заказа:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  const acceptOrder = useCallback(async (id: string, driverId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('✅ Принимаем заказ:', { id, driverId });
      const response = await api.acceptOrder(id, driverId);
      
      if (response.error) {
        setError(response.error);
        console.error('❌ Ошибка принятия заказа:', response.error);
        return false;
      } else if (response.data) {
        console.log('✅ Заказ принят:', response.data);
        // Обновляем список заказов
        await fetchOrders();
        return true;
      }
      
      return false;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка';
      setError(errorMessage);
      console.error('💥 Ошибка при принятии заказа:', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  const cancelOrder = useCallback(async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('❌ Отменяем заказ:', id);
      const response = await api.cancelOrder(id);
      
      if (response.error) {
        setError(response.error);
        console.error('❌ Ошибка отмены заказа:', response.error);
        return false;
      } else if (response.data) {
        console.log('✅ Заказ отменен:', response.data);
        // Обновляем список заказов
        await fetchOrders();
        return true;
      }
      
      return false;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка';
      setError(errorMessage);
      console.error('💥 Ошибка при отмене заказа:', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  return {
    orders,
    loading,
    error,
    createOrder,
    createOrderWithPrice,
    fetchOrders,
    acceptOrder,
    cancelOrder,
    clearError,
  };
}
