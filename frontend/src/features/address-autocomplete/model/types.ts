/**
 * Типы для address-autocomplete feature
 */

export type AddressItem = {
  title: string;
  city?: string;
  region?: string;
  addr?: string;
  type: "adm_div" | "street" | "building" | "branch" | "station" | "attraction" | "rubric" | "object";
  point?: {
    lon: number;
    lat: number;
  };
  _dist?: number; // расстояние в метрах (для "to")
};

export type CityInfo = {
  title: string;
  region: string;
  city: string;
  point?: { lon: number; lat: number };
};

export type StreetInfo = {
  title: string;
  city: string;
  point?: { lon: number; lat: number };
};

export type AddressFieldState = {
  q: string;
  list: AddressItem[];
  open: boolean;
  selectedValue: string;
  selectedCity: CityInfo | null;
  selectedStreet: StreetInfo | null;
  skipSuggestLoad: boolean;
};

