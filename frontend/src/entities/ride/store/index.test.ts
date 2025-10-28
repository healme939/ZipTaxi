import { beforeEach,describe, expect, it } from 'vitest';

import { useRideStore } from './index';

describe('Ride Store', () => {
  beforeEach(() => {
    // Reset store state before each test
    const { clearFrom, clearTo, setCalc, setLoading } = useRideStore.getState();
    clearFrom();
    clearTo();
    setCalc(undefined, undefined, undefined);
    setLoading(false);
  });

  it('should initialize with empty state', () => {
    const state = useRideStore.getState();
    
    expect(state.fromLabel).toBe('');
    expect(state.toLabel).toBe('');
    expect(state.fromPoint).toBeUndefined();
    expect(state.toPoint).toBeUndefined();
    expect(state.loading).toBe(false);
    expect(state.distance).toBeUndefined();
    expect(state.duration).toBeUndefined();
    expect(state.price).toBeUndefined();
  });

  it('should set from address', () => {
    const { setFrom } = useRideStore.getState();
    const point = { lon: 37.6176, lat: 55.7539 };
    
    setFrom('Москва, Красная площадь', point);
    
    const state = useRideStore.getState();
    expect(state.fromLabel).toBe('Москва, Красная площадь');
    expect(state.fromPoint).toEqual(point);
  });

  it('should set to address', () => {
    const { setTo } = useRideStore.getState();
    const point = { lon: 37.6176, lat: 55.7539 };
    
    setTo('Москва, Красная площадь', point);
    
    const state = useRideStore.getState();
    expect(state.toLabel).toBe('Москва, Красная площадь');
    expect(state.toPoint).toEqual(point);
  });

  it('should clear from address', () => {
    const { setFrom, clearFrom } = useRideStore.getState();
    const point = { lon: 37.6176, lat: 55.7539 };
    
    setFrom('Москва, Красная площадь', point);
    clearFrom();
    
    const state = useRideStore.getState();
    expect(state.fromLabel).toBe('');
    expect(state.fromPoint).toBeUndefined();
  });

  it('should clear to address', () => {
    const { setTo, clearTo } = useRideStore.getState();
    const point = { lon: 37.6176, lat: 55.7539 };
    
    setTo('Москва, Красная площадь', point);
    clearTo();
    
    const state = useRideStore.getState();
    expect(state.toLabel).toBe('');
    expect(state.toPoint).toBeUndefined();
  });

  it('should set calculation results', () => {
    const { setCalc } = useRideStore.getState();
    
    setCalc(5.2, 15, 250);
    
    const state = useRideStore.getState();
    expect(state.distance).toBe(5.2);
    expect(state.duration).toBe(15);
    expect(state.price).toBe(250);
  });

  it('should set loading state', () => {
    const { setLoading } = useRideStore.getState();
    
    setLoading(true);
    expect(useRideStore.getState().loading).toBe(true);
    
    setLoading(false);
    expect(useRideStore.getState().loading).toBe(false);
  });

  it('should set ride type', () => {
    const { setRideType } = useRideStore.getState();
    
    setRideType('cargo');
    expect(useRideStore.getState().rideType).toBe('cargo');
    
    setRideType('passenger');
    expect(useRideStore.getState().rideType).toBe('passenger');
  });

  it('should clear all state', () => {
    const { setFrom, setTo, setCalc, clearFrom, clearTo } = useRideStore.getState();
    
    setFrom('From', { lon: 1, lat: 1 });
    setTo('To', { lon: 2, lat: 2 });
    setCalc(5, 10, 100);
    
    clearFrom();
    clearTo();
    setCalc(undefined, undefined, undefined);
    
    const state = useRideStore.getState();
    expect(state.fromLabel).toBe('');
    expect(state.toLabel).toBe('');
    expect(state.fromPoint).toBeUndefined();
    expect(state.toPoint).toBeUndefined();
    expect(state.distance).toBeUndefined();
    expect(state.duration).toBeUndefined();
    expect(state.price).toBeUndefined();
  });
});
