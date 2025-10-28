/**
 * API функции для работы с картой 2GIS
 */

// Типизация для 2GIS MapGL
declare global {
  interface Window {
    mapgl: any;
  }
}

export type MapInstance = any;
export type MarkerInstance = any;
export type CircleInstance = any;

/**
 * Инициализация карты
 */
export function initMap(
  container: HTMLDivElement,
  center: [number, number],
  zoom: number
): MapInstance | null {
  if (!window.mapgl) return null;

  return new window.mapgl.Map(container, {
    key: "3ef57fe4-30c0-4d90-9380-7b05a7a2422c",
    center,
    zoom,
  });
}

/**
 * Установка центра карты
 */
export function centerMap(map: MapInstance | null, lon: number, lat: number) {
  if (map) {
    map.setCenter([lon, lat]);
  }
}

/**
 * Установка зума карты на основе радиуса погрешности
 */
export function setZoomForAccuracy(map: MapInstance | null, radiusMeters: number) {
  if (!map) return;

  // Рассчитываем оптимальный зум на основе радиуса
  let zoom: number;
  if (radiusMeters <= 20) {
    zoom = 18;
  } else if (radiusMeters < 50) {
    zoom = 17;
  } else if (radiusMeters < 100) {
    zoom = 16;
  } else if (radiusMeters < 250) {
    zoom = 15;
  } else if (radiusMeters < 500) {
    zoom = 14;
  } else if (radiusMeters < 1000) {
    zoom = 13;
  } else if (radiusMeters < 2000) {
    zoom = 12;
  } else if (radiusMeters < 5000) {
    zoom = 11;
  } else if (radiusMeters < 10000) {
    zoom = 10;
  } else if (radiusMeters < 20000) {
    zoom = 9;
  } else if (radiusMeters < 50000) {
    zoom = 8;
  } else if (radiusMeters < 100000) {
    zoom = 9;
  } else if (radiusMeters < 200000) {
    zoom = 8;
  } else {
    zoom = 7;
  }

  map.setZoom(zoom);
}

/**
 * Установка центра и зума для видимости круга погрешности
 */
export function fitCircleToMap(
  map: MapInstance | null,
  lon: number,
  lat: number,
  radiusMeters: number
) {
  if (!map) return;

  // Устанавливаем центр карты на локацию пользователя
  map.setCenter([lon, lat]);

  // Устанавливаем зум
  setZoomForAccuracy(map, radiusMeters);
}

/**
 * Создание/обновление маркера
 */
export function createOrUpdateMarker(
  map: MapInstance | null,
  marker: MarkerInstance | null,
  coordinates: [number, number]
): MarkerInstance {
  if (!map || !window.mapgl) return marker;

  if (!marker) {
    return new window.mapgl.Marker(map, { coordinates });
  } else {
    marker.setCoordinates(coordinates);
    return marker;
  }
}

/**
 * Создание/обновление круга точности
 */
export function createOrUpdateCircle(
  map: MapInstance | null,
  circle: CircleInstance | null,
  coordinates: [number, number],
  radius: number
): CircleInstance {
  if (!map || !window.mapgl?.Circle) return circle;

  const r = Math.max(5, Math.floor(radius));

  if (!circle) {
    return new window.mapgl.Circle(map, {
      coordinates,
      radius: r,
      fillColor: "#1e90ff33",
      strokeColor: "#1e90ff",
      strokeWidth: 2,
    });
  } else {
    circle.setCoordinates(coordinates);
    circle.setRadius(r);
    return circle;
  }
}

/**
 * Получение геолокации пользователя
 */
/**
 * Получение геолокации пользователя
 * Использует стандартный getCurrentPosition
 */
export function getUserLocation(
  onSuccess: (coords: { lon: number; lat: number; accuracy: number }) => void,
  onError: (error: GeolocationPositionError) => void
) {
  if (
    !navigator.geolocation ||
    (location.protocol !== "https:" && location.hostname !== "localhost")
  ) {
    onError({ code: 0, message: "Geolocation not supported" } as GeolocationPositionError);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      onSuccess({
        lon: pos.coords.longitude,
        lat: pos.coords.latitude,
        accuracy: pos.coords.accuracy || 0,
      });
    },
    (error) => {
      onError(error);
    },
    { 
      enableHighAccuracy: true,
      timeout: 30000,
      maximumAge: 0
    }
  );
}

/**
 * Вычисление зума на основе радиуса погрешности
 */
export function calculateZoom(radiusMeters: number): number {
  if (radiusMeters <= 20) return 18;
  if (radiusMeters < 50) return 17;
  if (radiusMeters < 100) return 16;
  if (radiusMeters < 250) return 15;
  if (radiusMeters < 500) return 14;
  if (radiusMeters < 1000) return 13;
  if (radiusMeters < 2000) return 12;
  if (radiusMeters < 5000) return 11;
  if (radiusMeters < 10000) return 10;
  if (radiusMeters < 20000) return 9;
  if (radiusMeters < 50000) return 8;
  if (radiusMeters < 100000) return 9;
  if (radiusMeters < 200000) return 8;
  return 7;
}

