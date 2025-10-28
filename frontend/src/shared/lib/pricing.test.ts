import type { RideSettings } from '@entities/ride/model';
import { describe, expect, it } from 'vitest';

import { BASE_TARIFFS,calculateRidePrice } from './pricing';

describe('Pricing utilities', () => {
  describe('BASE_TARIFFS', () => {
    it('should have correct tariff for economy rides', () => {
      const tariff = BASE_TARIFFS.economy;
      expect(tariff.pricePerKm).toBeGreaterThan(0);
      expect(tariff.pricePerMin).toBeGreaterThan(0);
      expect(tariff.minPrice).toBeGreaterThan(0);
    });

    it('should have correct tariff for comfort rides', () => {
      const tariff = BASE_TARIFFS.comfort;
      expect(tariff.pricePerKm).toBeGreaterThan(0);
      expect(tariff.pricePerMin).toBeGreaterThan(0);
      expect(tariff.minPrice).toBeGreaterThan(0);
    });

    it('should have correct tariff for business rides', () => {
      const tariff = BASE_TARIFFS.business;
      expect(tariff.pricePerKm).toBeGreaterThan(0);
      expect(tariff.pricePerMin).toBeGreaterThan(0);
      expect(tariff.minPrice).toBeGreaterThan(0);
    });
  });

  describe('calculateRidePrice', () => {
    it('should calculate price correctly for short distance', () => {
      const settings: RideSettings = { 
        type: 'passenger', 
        passenger: { comfort: 'economy', hasLuggage: false, luggageSize: 'small', needChildSeat: false, needWheelchairAccess: false } 
      };
      const price = calculateRidePrice(settings, 1000, 600, 1.0); // 1km, 10min, 1x surge
      expect(price).toBeGreaterThan(0);
    });

    it('should apply minimum price', () => {
      const settings: RideSettings = { 
        type: 'passenger', 
        passenger: { comfort: 'economy', hasLuggage: false, luggageSize: 'small', needChildSeat: false, needWheelchairAccess: false } 
      };
      const price = calculateRidePrice(settings, 100, 60, 1.0); // 0.1km, 1min
      expect(price).toBeGreaterThanOrEqual(BASE_TARIFFS.economy.minPrice);
    });

    it('should calculate different prices for different tariffs', () => {
      const economySettings: RideSettings = { 
        type: 'passenger', 
        passenger: { comfort: 'economy', hasLuggage: false, luggageSize: 'small', needChildSeat: false, needWheelchairAccess: false } 
      };
      const comfortSettings: RideSettings = { 
        type: 'passenger', 
        passenger: { comfort: 'comfort', hasLuggage: false, luggageSize: 'small', needChildSeat: false, needWheelchairAccess: false } 
      };
      
      const economyPrice = calculateRidePrice(economySettings, 5000, 1800, 1.0);
      const comfortPrice = calculateRidePrice(comfortSettings, 5000, 1800, 1.0);
      
      expect(economyPrice).not.toBe(comfortPrice);
    });

    it('should apply surge multiplier correctly', () => {
      const settings: RideSettings = { 
        type: 'passenger', 
        passenger: { comfort: 'economy', hasLuggage: false, luggageSize: 'small', needChildSeat: false, needWheelchairAccess: false } 
      };
      
      const basePrice = calculateRidePrice(settings, 5000, 1800, 1.0);
      const surgePrice = calculateRidePrice(settings, 5000, 1800, 1.5);
      
      expect(surgePrice).toBeGreaterThan(basePrice);
      // Проверяем, что surge price примерно в 1.5 раза больше base price (с учетом округления)
      expect(surgePrice / basePrice).toBeCloseTo(1.5, 1);
    });
  });
});
