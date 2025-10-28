// AI:DOC-REF CONTEXT#integrations DECISIONS#2gis-api-2024-12-19 RULES#integration-patterns

// Типы для 2GIS API
type AdmDivItem = {
  type: string;
  name: string;
};

type Point2GIS = {
  lon?: number;
  lat?: number;
} | [number, number];

type GeocodeItem = {
  name?: string;
  full_address_name?: string;
  address_name?: string;
  address?: string;
  type: string;
  point?: Point2GIS;
  adm_div?: AdmDivItem | AdmDivItem[];
  purpose_name?: string;
};

type ReverseGeocodeResult = {
  title: string;
  addr: string;
  full_address_name: string;
  purpose_name: string;
  type: string;
  point?: { lon: number; lat: number };
  city: string;
  region: string;
  settlement: string;
};

/* ==== Ключ ==== */
const KEY = '3ef57fe4-30c0-4d90-9380-7b05a7a2422c';
const USE_FALLBACK = false; // Отключаем fallback для продакшн

/* ==== Хелперы ==== */
export const distanceMeters = (lon1: number, lat1: number, lon2: number, lat2: number) => {
  const toRad = (d: number) => d * Math.PI / 180, R = 6371000;
  const φ1 = toRad(lat1), φ2 = toRad(lat2), dφ = toRad(lat2 - lat1), dλ = toRad(lon2 - lon1);
  const a = Math.sin(dφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(dλ / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
export const fmtDist = (m?: number) => !m ? "— км" : m < 950 ? `${Math.round(m)} м` : `${(m / 1000).toFixed(m / 1000 < 10 ? 1 : 0)} км`;
export const fmtMin = (s?: number) => !s ? "— мин" : `${Math.round((s || 0) / 60)} мин`;

/* ==== Простая тарификация (минимально) ==== */
export function calcPrice(tariff: "economy" | "comfort" | "business", surge: number, distance = 0, duration = 0) {
  const cfg = {
    economy: { base: 90, perKm: 17, perMin: 4, min: 129 },
    comfort: { base: 120, perKm: 22, perMin: 6, min: 179 },
    business: { base: 200, perKm: 35, perMin: 9, min: 279 },
  }[tariff];
  const km = distance / 1000, min = duration / 60;
  const raw = cfg.base + cfg.perKm * km + cfg.perMin * min;
  return Math.max(Math.round(raw * surge), cfg.min);
}

/* ==== Крошечный кэш для маршрутов (снижает 429) ==== */
const routeCache = new Map<string, { d: number; t: number }>();
const key = (a: { lon: number; lat: number }, b: { lon: number; lat: number }) => `${a.lon},${a.lat}-${b.lon},${b.lat}`;

/* ==== Routing (POST) ==== */
export async function getRoute(a: { lon: number; lat: number }, b: { lon: number; lat: number }) {
  const k = key(a, b);
  if (routeCache.has(k)) return routeCache.get(k)!;

        // Fallback отключен для продакшн
        // if (USE_FALLBACK) {
        //   console.log("🔧 Используем fallback для routing API");
        //   const distance = distanceMeters(a.lon, a.lat, b.lon, b.lat);
        //   const duration = Math.round(distance / 1000 * 2 * 60); // Примерно 2 минуты на км
        //   const result = { d: distance, t: duration };
        //   routeCache.set(k, result);
        //   return result;
        // }

  const res = await fetch(`https://routing.api.2gis.com/routing/7.0.0/global?key=${encodeURIComponent(KEY)}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ points: [{ type: "stop", ...a }, { type: "stop", ...b }], transport: "driving", route_mode: "fastest", traffic_mode: "jam", locale: "ru" }),
  });

  if (res.status === 429) throw new Error("Превышен лимит 2GIS (429). Попробуйте позже.");
  if (!res.ok) throw new Error(`Routing HTTP ${res.status}`);

  const json = await res.json(); const route = json?.result?.[0];
  if (!route) throw new Error("Маршрут не найден");
  const out = { d: route.total_distance as number, t: route.total_duration as number };
  routeCache.set(k, out); return out;
}

/* ==== Reverse Geocoding (GET) ==== */
export async function reverseGeocode(lat: number, lon: number) {
  const url = new URL("https://catalog.api.2gis.com/3.0/items/geocode");
  url.searchParams.set("lat", lat.toString());
  url.searchParams.set("lon", lon.toString());
  url.searchParams.set("type", "building");
  url.searchParams.set("fields", "items.address,items.adm_div,items.point,items.full_address_name");
  url.searchParams.set("page_size", "1");
  url.searchParams.set("key", KEY);

  console.log("🔍 Отправляем запрос к Geocoder API:", url.toString());
  const res = await fetch(url.toString());
  console.log("🔍 Ответ от Geocoder API:", res.status, res.statusText);
  
  if (!res.ok) {
    const errorText = await res.text();
    console.error("Geocoder API Error:", {
      status: res.status,
      statusText: res.statusText,
      url: url.toString(),
      errorText: errorText
    });
    
    if (res.status === 429) {
      throw new Error("Превышен лимит запросов к 2GIS API (429). Попробуйте позже.");
    }
    throw new Error(`Ошибка Geocoder API: ${res.status}`);
  }
  
  const response = await res.json();
  console.log("Geocoder response:", response);
  const items = response?.result?.items ?? [];
  
  if (items.length === 0) return null;
  
  const item = items[0];
  const result = {
    title: item.name || item.full_address_name || "",
    addr: item.full_address_name || item.address || "",
    full_address_name: item.full_address_name || "",
    purpose_name: item.purpose_name || "",
    type: item.type,
    point: item.point ? ("lon" in item.point ? item.point : { lon: item.point[0], lat: item.point[1] }) : undefined,
    city: item.adm_div?.find?.((d: AdmDivItem) => d.type === "city")?.name || "",
    region: item.adm_div?.find?.((d: AdmDivItem) => d.type === "region" || d.type === "area")?.name || "",
    settlement: item.adm_div?.find?.((d: AdmDivItem) => d.type === "settlement")?.name || "",
  };
  
  console.log("📍 Результат reverseGeocode:", result.title, "в точке", result.point);
  
  return result;
}

/* ==== Suggests (GET) ==== */
export async function suggest(q: string, ref: { lon: number; lat: number }) {
        // Fallback отключен для продакшн
        // if (USE_FALLBACK) {
        //   console.log("🔧 Используем fallback для suggest API (2GIS блокирует localhost)");
        //   return [
        //     {
        //       title: "Красная площадь",
        //       addr: "Москва, Красная площадь, 1",
        //       type: "building",
        //       region: "Москва",
        //       city: "Москва",
        //       point: { lon: 37.621, lat: 55.753 }
        //     },
        //     {
        //       title: "Тверская улица",
        //       addr: "Москва, Тверская улица",
        //       type: "street",
        //       region: "Москва", 
        //       city: "Москва",
        //       point: { lon: 37.610, lat: 55.760 }
        //     },
        //     {
        //       title: "Москва",
        //       addr: "Москва",
        //       type: "adm_div",
        //       region: "Москва",
        //       city: "Москва", 
        //       point: { lon: 37.6175, lat: 55.7520 }
        //     }
        //   ];
        // }

  const url = new URL("https://catalog.api.2gis.com/3.0/suggests");
  url.searchParams.set("q", q);
  url.searchParams.set("location", `${ref.lon},${ref.lat}`);
  url.searchParams.set("suggest_type", "route_endpoint");
  url.searchParams.set("fields", "items.point,items.address_name,items.full_address_name,items.type,items.name,items.adm_div,items.region,items.context,items.rubric");
  url.searchParams.set("key", KEY);

  console.log("🔍 Отправляем запрос к 2GIS API:", url.toString());
  const res = await fetch(url.toString());
  console.log("🔍 Ответ от 2GIS API:", res.status, res.statusText);
  
  // Подробное логирование ошибок
  if (!res.ok) {
    const errorText = await res.text();
    console.error("API Error:", {
      status: res.status,
      statusText: res.statusText,
      url: url.toString(),
      errorText: errorText
    });
    
    if (res.status === 429) {
      throw new Error("Превышен лимит запросов к 2GIS API (429). Попробуйте позже.");
    } else if (res.status === 401) {
      throw new Error("Неверный API ключ 2GIS (401). Проверьте NEXT_PUBLIC_DGIS_KEY в .env.local");
    } else if (res.status === 403) {
      throw new Error("Доступ запрещен к 2GIS API (403). Проверьте права доступа.");
    } else {
      throw new Error(`Ошибка 2GIS API: ${res.status} ${res.statusText}`);
    }
  }
  
  const response = await res.json();
  console.log("API response for query:", q, response);
  const items = response?.result?.items ?? [];

  // Показываем все результаты без фильтрации
  const filteredItems = items;

  return filteredItems.map((i: GeocodeItem) => {
    const title = i.type === "adm_div" ? i.name : (i.name ?? i.full_address_name ?? i.address_name ?? "");
    const addr = i.full_address_name ?? i.address_name ?? "";

    // Извлечение региона из API (adm_div)
    let region = "";
    let city = "";

    // Извлекаем регион из adm_div (административное деление)
    if (i.adm_div) {
      const admDiv = Array.isArray(i.adm_div) ? i.adm_div : [i.adm_div];
      
      // Отладка для городов
      if (i.type === "adm_div") {
        console.log("City adm_div:", admDiv);
      }
      
      // Ищем регион/область/край в иерархии
      for (const div of admDiv) {
        if (div.type === "region" || div.type === "area" || div.type === "republic" || 
            div.type === "krai" || div.type === "autonomous_okrug" || 
            div.type === "district" || div.type === "division") {
          region = div.name;
          break;
        }
      }
    }
    
    // Если не нашли регион в adm_div, пробуем извлечь из адреса
    if (!region && addr && i.type === "adm_div") {
      // Ищем в адресе упоминания областей, краев, республик
      const regionMatch = addr.match(/([А-Яа-я]+ (?:область|край|республика|АО|автономный округ))/i);
      if (regionMatch) {
        region = regionMatch[1];
      }
    }

    // Для улиц, заведений, остановок и домов извлекаем город
    if ((i.type === "street" || i.type === "branch" || i.type === "station" || i.type === "building") && !city) {
      // Сначала пробуем из adm_div (административное деление)
      if (i.adm_div) {
        const admDiv = Array.isArray(i.adm_div) ? i.adm_div : [i.adm_div];
        for (const div of admDiv) {
          if (div.type === "city" || div.type === "settlement") {
            city = div.name;
            break;
          }
        }
      }

      // Если не нашли в adm_div, пробуем из адреса
      if (!city && addr) {
        const addrParts = addr.split(",");
        if (addrParts.length > 0) {
          const firstPart = addrParts[0].trim();
          // Проверяем, что это похоже на город (не улица)
          if (firstPart && !firstPart.includes("улица") && !firstPart.includes("проспект") &&
            !firstPart.includes("переулок") && !firstPart.includes("площадь") &&
            !firstPart.includes("шоссе") && !firstPart.includes("набережная")) {
            city = firstPart;
          }
        }
      }
    }

    const result = {
      title,
      addr,
      type: i.type,
      region,
      city,
      point: i.point ? ("lon" in i.point ? i.point : { lon: i.point[0], lat: i.point[1] }) : undefined,
    };


    return result;
  });
}
