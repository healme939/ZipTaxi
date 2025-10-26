Что это: MapGL — JS-библиотека WebGL-карт 2ГИС/Urbi для веба. Даёт 3D-карту, маркеры/геометрии/источники данных, стили, события, плагины. 
docs-new.2gis.com

Версионирование загрузчика:

Рекомендуется указывать мажорную ветку (https://mapgl.2gis.com/api/js/v1) или фиксированную версию (.../v1.xx.x) при необходимости воспроизводимости. 
docs.urbi.ae

Ключ доступа (обязателен):

Ключ создаётся в «Platform Manager» → API Keys; первый ключ появляется автоматически при первой подписке. 
docs-new.2gis.com

Установка и первый запуск (два пути):

Через CDN-скрипт (классика из доков):

<script src="https://mapgl.2gis.com/api/js/v1"></script>
<script>
  const map = new mapgl.Map('container', {
    center: [55.31878, 25.23584],
    zoom: 13,
    key: 'ВАШ_API_KEY',
  });
</script>


(инициализация карты — базовый паттерн в референсе и примерах) 
docs-new.2gis.com
+1

Через npm:

npm i @2gis/mapgl

import * as mapgl from '@2gis/mapgl';
const map = new mapgl.Map('container', { center: [55.31878, 25.23584], zoom: 13, key: 'ВАШ_API_KEY' });


(пакет и пример инициализации отражены на npm) 
npmjs.com

Маркеры (ключевое API):

Создание:

const marker = new mapgl.Marker(map, {
  coordinates: [55.31878, 25.23584],
  icon: 'https://docs.2gis.com/img/mapgl/marker.svg',
  label: { text: 'Hello', offset: [0, -10] }
});
marker.on('click', () => alert('Marker clicked'));


Поддерживаются иконки, подписи, выравнивание, события (on('click', ...)). 
docs-new.2gis.com

Геометрии и динамические объекты:

Круги/лайн-строки/полигоны, «динамические объекты» с событиями — см. референс классов (например, CircleMarker и таблицы событий). 
docs-new.2gis.com

Источники данных и стили:

Собственные data sources, style-спеки, плюс иммерсивные 3D-фичи (модели/экструзии) — полезно для кастомного визуального языка карты. 
docs.2gis.com

Плагины и примеры:

Официальные демо и исходники: «MapGL Examples» (в доках и отдельной витрине примеров от 2ГИС). Это лучший способ быстро найти рабочий паттерн. 
docs.2gis.com
+1

On-Prem (если нужно)

Есть инструкции по on-prem установке сервисов карт и сервиса ключей (Cassandra/Redis/S3/Postgres + интеграция с Keys API). Это отдельный сценарий деплоя.