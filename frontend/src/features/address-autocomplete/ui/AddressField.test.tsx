import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach,describe, expect, it, vi } from 'vitest';

import type { AddressItem } from '../model/types';
import AddressField from './AddressField';

// Mock the useAddressField hook
const mockUseAddressField = {
  q: '',
  list: [] as AddressItem[],
  open: false,
  isLoading: false,
  selectedValue: '',
  selectedCity: null,
  selectedStreet: null,
  inputRef: { current: null },
  handleInputChange: vi.fn(),
  choose: vi.fn(),
  clear: vi.fn(),
  onFocus: vi.fn(),
};

vi.mock('../model/use-address-field', () => ({
  useAddressField: () => mockUseAddressField,
}));

// Mock the ride store
vi.mock('@entities/ride/store', () => ({
  useRideStore: () => ({
    setFrom: vi.fn(),
    setTo: vi.fn(),
    startSelectingOnMap: vi.fn(),
  }),
}));

describe('AddressField', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render input field', () => {
    render(<AddressField kind="from" label="Откуда" />);
    
    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', 'Укажите адрес или место');
  });

  it('should render "to" field with correct placeholder', () => {
    render(<AddressField kind="to" label="Куда" />);
    
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('placeholder', 'Пункт назначения');
  });

  it('should handle input changes', () => {
    render(<AddressField kind="from" label="Откуда" />);
    
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'Москва' } });
    
    expect(mockUseAddressField.handleInputChange).toHaveBeenCalledWith('Москва');
  });

  it('should show suggestions when open', () => {
    mockUseAddressField.open = true;
    mockUseAddressField.list = [
      {
        title: 'Москва, Красная площадь',
        type: 'building',
        point: { lon: 37.6176, lat: 55.7539 },
      },
    ] as AddressItem[];

    render(<AddressField kind="from" label="Откуда" />);
    
    expect(screen.getByText('Москва, Красная площадь')).toBeInTheDocument();
  });

  it('should handle suggestion click', () => {
    mockUseAddressField.open = true;
    mockUseAddressField.list = [
      {
        title: 'Москва, Красная площадь',
        type: 'building',
        point: { lon: 37.6176, lat: 55.7539 },
      },
    ] as AddressItem[];

    render(<AddressField kind="from" label="Откуда" />);
    
    const suggestion = screen.getByText('Москва, Красная площадь');
    fireEvent.click(suggestion);
    
    expect(mockUseAddressField.choose).toHaveBeenCalled();
  });

  it('should show clear button when there is text', () => {
    mockUseAddressField.q = 'Москва';

    render(<AddressField kind="from" label="Откуда" />);
    
    const clearButton = screen.getByText('✕');
    expect(clearButton).toBeInTheDocument();
    
    fireEvent.click(clearButton);
    expect(mockUseAddressField.clear).toHaveBeenCalled();
  });

  it('should show geolocation button for "from" field', () => {
    mockUseAddressField.q = '';

    render(<AddressField kind="from" label="Откуда" />);
    
    const geoButton = screen.getByTitle('Моё местоположение');
    expect(geoButton).toBeInTheDocument();
  });

  it('should not show geolocation button for "to" field', () => {
    mockUseAddressField.q = '';

    render(<AddressField kind="to" label="Куда" />);
    
    const geoButton = screen.queryByTitle('Моё местоположение');
    expect(geoButton).not.toBeInTheDocument();
  });
});
