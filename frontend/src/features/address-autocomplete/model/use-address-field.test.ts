import { act,renderHook } from '@testing-library/react';
import { beforeEach,describe, expect, it, vi } from 'vitest';

import type { AddressItem } from './types';
import { useAddressField } from './use-address-field';

// Mock the ride store
vi.mock('@entities/ride/store', () => ({
  useRideStore: () => ({
    fromPoint: null,
    isSelectingOnMap: false,
    selectingFor: null,
    setFrom: vi.fn(),
    setTo: vi.fn(),
  }),
}));

// Mock geolocation
const mockGeolocation = {
  getCurrentPosition: vi.fn(),
  watchPosition: vi.fn(),
  clearWatch: vi.fn(),
};

Object.defineProperty(global.navigator, 'geolocation', {
  value: mockGeolocation,
  writable: true,
});

// Mock the sub-hooks
vi.mock('./use-geolocation', () => ({
  useGeolocation: vi.fn(() => ({ userLocation: { lon: 37, lat: 55 }, geolocationError: null })),
}));

vi.mock('./use-suggestions', () => ({
  useSuggestions: vi.fn(() => ({
    suggestions: [],
    isOpen: false,
    isLoading: false,
    clearSuggestions: vi.fn(),
  })),
}));

vi.mock('./use-address-sync', () => ({
  useAddressSync: vi.fn(() => ({
    query: '',
    selectedValue: '',
    selectedCity: null,
    selectedStreet: null,
    handleInputChange: vi.fn(),
    choose: vi.fn(),
    clear: vi.fn(),
  })),
}));

describe('useAddressField', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with empty state', () => {
    const { result } = renderHook(() => 
      useAddressField({ kind: 'from' })
    );

    expect(result.current.q).toBe('');
    expect(result.current.list).toEqual([]);
    expect(result.current.open).toBe(false);
    expect(result.current.selectedValue).toBe('');
  });

  it('should handle input changes', async () => {
    const mockHandleInputChange = vi.fn();
    const { useAddressSync } = await import('./use-address-sync');
    vi.mocked(useAddressSync).mockReturnValue({
      query: 'Москва',
      selectedValue: '',
      selectedCity: null,
      selectedStreet: null,
      handleInputChange: mockHandleInputChange,
      choose: vi.fn(),
      clear: vi.fn(),
    });

    const { result } = renderHook(() => 
      useAddressField({ kind: 'from' })
    );

    act(() => {
      result.current.handleInputChange('Москва');
    });

    expect(mockHandleInputChange).toHaveBeenCalledWith('Москва');
  });

  it('should handle address selection', async () => {
    const mockChoose = vi.fn();
    const mockClearSuggestions = vi.fn();
    
    const { useAddressSync } = await import('./use-address-sync');
    const { useSuggestions } = await import('./use-suggestions');
    
    vi.mocked(useAddressSync).mockReturnValue({
      query: 'Москва, Красная площадь',
      selectedValue: 'Москва, Красная площадь',
      selectedCity: null,
      selectedStreet: null,
      handleInputChange: vi.fn(),
      choose: mockChoose,
      clear: vi.fn(),
    });
    
    vi.mocked(useSuggestions).mockReturnValue({
      suggestions: [],
      isOpen: false,
      isLoading: false,
      clearSuggestions: mockClearSuggestions,
    });

    const { result } = renderHook(() => 
      useAddressField({ kind: 'from' })
    );

    const mockAddress: AddressItem = {
      title: 'Москва, Красная площадь',
      type: 'building',
      point: { lon: 37.6176, lat: 55.7539 },
      addr: 'Красная площадь, 1',
    };

    act(() => {
      result.current.choose(mockAddress);
    });

    expect(mockChoose).toHaveBeenCalledWith(mockAddress);
    expect(mockClearSuggestions).toHaveBeenCalled();
    expect(result.current.q).toBe('Москва, Красная площадь');
    expect(result.current.selectedValue).toBe('Москва, Красная площадь');
  });

  it('should clear field', async () => {
    const mockClear = vi.fn();
    const { useAddressSync } = await import('./use-address-sync');
    
    vi.mocked(useAddressSync).mockReturnValue({
      query: '',
      selectedValue: '',
      selectedCity: null,
      selectedStreet: null,
      handleInputChange: vi.fn(),
      choose: vi.fn(),
      clear: mockClear,
    });

    const { result } = renderHook(() => 
      useAddressField({ kind: 'from' })
    );

    act(() => {
      result.current.clear();
    });

    expect(mockClear).toHaveBeenCalled();
    expect(result.current.q).toBe('');
    expect(result.current.selectedValue).toBe('');
  });

  it('should handle autoFocus', () => {
    // This test is more complex because it involves DOM manipulation
    // For now, we'll just verify the hook doesn't crash with autoFocus
    const { result } = renderHook(() => 
      useAddressField({ kind: 'from', autoFocus: true })
    );

    expect(result.current).toBeDefined();
    expect(result.current.q).toBe('');
  });
});
