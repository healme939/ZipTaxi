/**
 * Хук для работы с геолокацией пользователя
 */

import { useEffect, useState } from "react";

export interface UserLocation {
  lon: number;
  lat: number;
}

export function useGeolocation() {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Геолокация не поддерживается браузером");
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lon: position.coords.longitude,
          lat: position.coords.latitude,
        });
        setIsLoading(false);
        setError(null);
      },
      (error) => {
        console.log("Геолокация для поиска недоступна:", error.message);
        setError(error.message);
        setIsLoading(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000, // 5 минут
      }
    );
  }, []);

  return {
    userLocation,
    isLoading,
    error,
  };
}
