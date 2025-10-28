// Временная версия без zod до установки пакета
export const env = {
  NEXT_PUBLIC_MAPGL_KEY: process.env.NEXT_PUBLIC_MAPGL_KEY || 'demo_key',
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  NODE_ENV: process.env.NODE_ENV || 'development',
} as const;

// Проверка обязательных переменных
if (!process.env.NEXT_PUBLIC_MAPGL_KEY) {
  console.warn('⚠️ NEXT_PUBLIC_MAPGL_KEY не установлен, используется demo_key');
}

export const config = {
  api: {
    baseUrl: env.NEXT_PUBLIC_API_URL,
    timeout: 30000,
    retries: 3,
  },
  map: {
    apiKey: env.NEXT_PUBLIC_MAPGL_KEY,
    defaultCenter: [37.6176, 55.7558] as [number, number],
    defaultZoom: 12,
  },
  app: {
    isDevelopment: env.NODE_ENV === 'development',
    isProduction: env.NODE_ENV === 'production',
  },
} as const;
