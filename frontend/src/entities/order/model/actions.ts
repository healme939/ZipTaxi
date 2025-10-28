// Асинхронные действия для orders без прямого HTTP в store
import { apiClient } from '@shared/api/client';

import type { CreateOrderRequest,Order } from '../model';

export class OrdersActions {
  static async fetchOrders(): Promise<Order[]> {
    const response = await apiClient.get<Order[]>('/orders');
    if (response.error) {
      throw new Error(response.error);
    }
    return response.data || [];
  }

  static async createOrder(orderData: CreateOrderRequest): Promise<Order> {
    const response = await apiClient.post<Order>('/orders', orderData);
    if (response.error) {
      throw new Error(response.error);
    }
    return response.data!;
  }

  static async updateOrder(orderId: string, updates: Partial<Order>): Promise<Order> {
    const response = await apiClient.put<Order>(`/orders/${orderId}`, updates);
    if (response.error) {
      throw new Error(response.error);
    }
    return response.data!;
  }

  static async deleteOrder(orderId: string): Promise<void> {
    const response = await apiClient.delete(`/orders/${orderId}`);
    if (response.error) {
      throw new Error(response.error);
    }
  }

  static async acceptOrder(orderId: string): Promise<Order> {
    const response = await apiClient.post<Order>(`/orders/${orderId}/accept`, {});
    if (response.error) {
      throw new Error(response.error);
    }
    return response.data!;
  }

  static async startOrder(orderId: string): Promise<Order> {
    const response = await apiClient.post<Order>(`/orders/${orderId}/start`, {});
    if (response.error) {
      throw new Error(response.error);
    }
    return response.data!;
  }

  static async completeOrder(orderId: string): Promise<Order> {
    const response = await apiClient.post<Order>(`/orders/${orderId}/complete`, {});
    if (response.error) {
      throw new Error(response.error);
    }
    return response.data!;
  }
}
