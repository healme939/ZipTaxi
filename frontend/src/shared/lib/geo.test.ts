import { haversineDistance } from '@shared/lib/geo';
import { describe, expect,it } from 'vitest';

describe('Geo utilities', () => {
  it('should calculate haversine distance', () => {
    const distance = haversineDistance(55.7558, 37.6176, 55.7558, 37.6177);
    expect(distance).toBeCloseTo(0.0063, 3);
  });

  it('should return 0 for same coordinates', () => {
    const distance = haversineDistance(55.7558, 37.6176, 55.7558, 37.6176);
    expect(distance).toBe(0);
  });
});
