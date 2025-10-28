import { beforeEach,describe, expect, it, vi } from 'vitest';

import { api } from './index';

// Mock fetch
global.fetch = vi.fn();

describe('API Client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createOrder', () => {
    it('should create order successfully', async () => {
      const mockOrder = {
        id: 'order-1',
        userId: 'user-1',
        fromAddress: 'Москва',
        toAddress: 'Санкт-Петербург',
        price: 1000,
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockOrder,
      });

      const result = await api.createOrder({
        userId: 'user-1',
        fromAddress: 'Москва',
        toAddress: 'Санкт-Петербург',
        fromPoint: { lat: 55.7558, lng: 37.6176 },
        toPoint: { lat: 59.9311, lng: 30.3609 },
        distance: 635,
        duration: 360,
        price: 1000,
        orderType: 'PASSENGER',
        settings: { type: 'passenger', passenger: { comfort: 'economy', hasLuggage: false, luggageSize: 'small', needChildSeat: false, needWheelchairAccess: false } },
        comment: '',
      });

      expect(result.error).toBeNull();
      expect(result.data).toEqual(mockOrder);
      expect(global.fetch).toHaveBeenCalledWith('http://localhost:3001/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: expect.any(String),
      });
    });

    it('should handle API errors', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        text: async () => 'Validation failed',
      });

      const result = await api.createOrder({
        userId: 'user-1',
        fromAddress: '',
        toAddress: '',
        fromPoint: { lat: 0, lng: 0 },
        toPoint: { lat: 0, lng: 0 },
        distance: 0,
        duration: 0,
        price: 0,
        orderType: 'PASSENGER',
        settings: { type: 'passenger', passenger: { comfort: 'economy', hasLuggage: false, luggageSize: 'small', needChildSeat: false, needWheelchairAccess: false } },
        comment: '',
      });

      expect(result.error).toBe('HTTP 400: Bad Request');
      expect(result.data).toBeNull();
    });

    it('should handle network errors', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

      const result = await api.createOrder({
        userId: 'user-1',
        fromAddress: 'Москва',
        toAddress: 'Санкт-Петербург',
        fromPoint: { lat: 55.7558, lng: 37.6176 },
        toPoint: { lat: 59.9311, lng: 30.3609 },
        distance: 635,
        duration: 360,
        price: 1000,
        orderType: 'PASSENGER',
        settings: { type: 'passenger', passenger: { comfort: 'economy', hasLuggage: false, luggageSize: 'small', needChildSeat: false, needWheelchairAccess: false } },
        comment: '',
      });

      expect(result.error).toBe('Network error');
      expect(result.data).toBeNull();
    });
  });

  describe('cancelOrder', () => {
    it('should cancel order successfully', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'order-1', status: 'CANCELLED' }),
      });

      const result = await api.cancelOrder('order-1');

      expect(result.error).toBeNull();
      expect(result.data).toEqual({ id: 'order-1', status: 'CANCELLED' });
      expect(global.fetch).toHaveBeenCalledWith('http://localhost:3001/orders/order-1/cancel', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
      });
    });

    it('should handle cancellation errors', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        text: async () => 'Order not found',
      });

      const result = await api.cancelOrder('invalid-order');

      expect(result.error).toBe('HTTP 404: Not Found');
      expect(result.data).toBeNull();
    });
  });

  describe('getOrders', () => {
    it('should fetch orders successfully', async () => {
      const mockOrders = [
        { id: 'order-1', status: 'PENDING' },
        { id: 'order-2', status: 'COMPLETED' },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockOrders,
      });

      const result = await api.getOrders();

      expect(result.error).toBeNull();
      expect(result.data).toEqual(mockOrders);
      expect(global.fetch).toHaveBeenCalledWith('http://localhost:3001/orders', {
        headers: { 'Content-Type': 'application/json' },
      });
    });
  });
});
