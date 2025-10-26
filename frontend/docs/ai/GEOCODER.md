# 2GIS — Geocoder API (cheatsheet)

## Базовый эндпоинт
GET https://catalog.api.2gis.com/3.0/items/geocode

- Прямое геокодирование: `?q=АДРЕС&key=...`
- Обратное геокодирование: `?lat=..&lon=..&key=...`
- Ответ: JSON. Требуется ключ. См. обзор.  
Источник: Обзор Geocoder API. [docs-new.2gis.com/api/search/geocoder/overview] :contentReference[oaicite:3]{index=3}

## Частые параметры
- `q`: строка адреса/объекта (прямое). :contentReference[oaicite:4]{index=4}
- `lat`, `lon`: координаты (обратное). :contentReference[oaicite:5]{index=5}
- `type`: фильтр по типам (например, `building`, `street`, `adm_div.city`). :contentReference[oaicite:6]{index=6}
- `fields`: дополнительные поля (напр. `items.address`, `items.adm_div`, `items.point`, `items.full_address_name`). Некоторые требуют доп. разрешений. :contentReference[oaicite:7]{index=7}
- `location=lon,lat` + `sort=distance`: привязать поиск к точке (прямое). :contentReference[oaicite:8]{index=8}
- `point=lon,lat` + `radius`: круг поиска; `point1`/`point2`: bbox; `polygon=WKT`: произвольный полигон. :contentReference[oaicite:9]{index=9}
- Пагинация: `page_size`, `page`. :contentReference[oaicite:10]{index=10}
- Город: сначала найдите `city_id` (по точке или названию), затем используйте `city_id` в дальнейшем. :contentReference[oaicite:11]{index=11}

## Типовые задачи

### 1) Дом под центром камеры (reverse)
- С MapGL берём центр: `const [lon, lat] = map.getCenter();`
- Запрос:  
  `.../3.0/items/geocode?lon={lon}&lat={lat}&type=building&fields=items.address,items.adm_div,items.point&key=...`  
  Вернёт ближайшее здание и адрес. :contentReference[oaicite:12]{index=12}

### 2) Поиск адреса около точки (forward + привязка к точке)
`.../3.0/items/geocode?q=Никитский переулок, 3&fields=items.point&location=37.62143,55.752966&sort=distance&key=...` :contentReference[oaicite:13]{index=13}

### 3) Ограничить количество
`...&page_size=1&page=1` — например, берём только топ-результат. :contentReference[oaicite:14]{index=14}

### 4) Поиск подъезда (если нужны входы)
`...&fields=items.context,items.links.database_entrances`  
Требует доп. разрешений у ключа; координаты подъезда из `links.database_entrances[].geometry.points`. :contentReference[oaicite:15]{index=15}

## Замечания
- Для стабильных результатов указывайте `type` и `fields` явно. :contentReference[oaicite:16]{index=16}
- Всегда храните ключ в ENV (`NEXT_PUBLIC_MAPGL_KEY`).  
- Для частых запросов при движении карты — дебаунс + AbortController.
