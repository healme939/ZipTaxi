# 🔒 Настройка HTTPS для локальной разработки

## Проблема
Ошибка `"origin does not have permission to use Geolocation service"` возникает потому, что современные браузеры блокируют геолокацию для HTTP-соединений по соображениям безопасности.

## Решения

### 1. 🚀 **Быстрое решение - Использовать дефолтную локацию**
Карта теперь автоматически использует Москву как дефолтную локацию, если геолокация недоступна.

### 2. 🔧 **Настройка HTTPS для Next.js**

#### Вариант A: Использовать mkcert (рекомендуется)
```bash
# Установите mkcert
# Windows (Chocolatey):
choco install mkcert

# macOS (Homebrew):
brew install mkcert

# Linux:
sudo apt install mkcert

# Создайте локальный CA
mkcert -install

# Создайте сертификаты для localhost
mkcert localhost 127.0.0.1 ::1

# Переименуйте файлы
mv localhost+2.pem localhost.pem
mv localhost+2-key.pem localhost-key.pem
```

#### Вариант B: Использовать ngrok (для тестирования)
```bash
# Установите ngrok
# Скачайте с https://ngrok.com/

# Запустите туннель
ngrok http 3001

# Используйте HTTPS URL для тестирования
```

### 3. 📱 **Настройка Next.js для HTTPS**

Создайте файл `next.config.js`:
```javascript
const fs = require('fs');
const path = require('path');

const httpsOptions = {
  key: fs.readFileSync(path.join(__dirname, 'localhost-key.pem')),
  cert: fs.readFileSync(path.join(__dirname, 'localhost.pem')),
};

module.exports = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: '/api/:path*',
      },
    ];
  },
  // Раскомментируйте для HTTPS
  // server: {
  //   https: httpsOptions,
  // },
};
```

### 4. 🛠️ **Альтернативные решения**

#### A. Разрешить геолокацию в браузере
1. Откройте `chrome://settings/content/location`
2. Добавьте `http://192.168.0.244:3001` в разрешенные сайты
3. Или используйте флаг `--unsafely-treat-insecure-origin-as-secure=http://192.168.0.244:3001`

#### B. Использовать localhost вместо IP
```bash
# Добавьте в hosts файл
# Windows: C:\Windows\System32\drivers\etc\hosts
# macOS/Linux: /etc/hosts

127.0.0.1 localhost
192.168.0.244 localhost
```

### 5. 📋 **Проверка работы**

1. **Откройте консоль браузера** (F12)
2. **Ищите логи:**
   - `=== ЗАПРАШИВАЕМ ГЕОЛОКАЦИЮ ===`
   - `📍 Используем дефолтную локацию (Москва)`
3. **Карта должна загрузиться** с центром в Москве

### 6. 🎯 **Для продакшена**

В продакшене обязательно используйте HTTPS:
- Получите SSL сертификат (Let's Encrypt, Cloudflare)
- Настройте редирект с HTTP на HTTPS
- Убедитесь, что все API запросы идут по HTTPS

## Текущее состояние

✅ **Карта работает** с дефолтной локацией (Москва)  
✅ **Геолокация graceful fallback** - не блокирует загрузку  
✅ **Подробное логирование** для отладки  
⚠️ **Геолокация ограничена** для HTTP соединений  

## Следующие шаги

1. Протестируйте карту на мобильном устройстве
2. Если нужна геолокация - настройте HTTPS
3. Проверьте работу API ключа 2GIS
