// Web Worker для гео-вычислений
// Использование: new Worker('/workers/geo.worker.js')

self.onmessage = function(e: MessageEvent) {
  type Point = { lat: number; lng: number };
  type Polygon = Point[];
  type BatchPayload = { center: Point; points: Point[] };

  const { type, data } = e.data as
    | { type: 'HAVERSINE_DISTANCE'; data: { point1: Point; point2: Point } }
    | { type: 'POINT_IN_POLYGON'; data: { point: Point; polygon: Polygon } }
    | { type: 'BATCH_DISTANCES'; data: BatchPayload };
  
  switch (type) {
    case 'HAVERSINE_DISTANCE': {
      const distance = calculateHaversineDistance(data.point1, data.point2);
      self.postMessage({ type: 'HAVERSINE_RESULT', data: distance });
      break;
    }
      
    case 'POINT_IN_POLYGON': {
      const isInside = pointInPolygon(data.point, data.polygon);
      self.postMessage({ type: 'POLYGON_RESULT', data: isInside });
      break;
    }
      
    case 'BATCH_DISTANCES': {
      const distances = (data as BatchPayload).points.map((point: Point) => 
        calculateHaversineDistance((data as BatchPayload).center, point)
      );
      self.postMessage({ type: 'BATCH_RESULT', data: distances });
      break;
    }
      
    default:
      console.warn('Unknown message type:', type);
  }
};

type Point = { lat: number; lng: number };

function calculateHaversineDistance(point1: Point, point2: Point) {
  const R = 6371; // Радиус Земли в км
  const dLat = toRadians(point2.lat - point1.lat);
  const dLng = toRadians(point2.lng - point1.lng);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(point1.lat)) * Math.cos(toRadians(point2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function pointInPolygon(point: Point, polygon: Point[]) {
  const { lat, lng } = point;
  let inside = false;
  
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const { lat: latI, lng: lngI } = polygon[i];
    const { lat: latJ, lng: lngJ } = polygon[j];
    
    if (
      ((lngI > lng) !== (lngJ > lng)) &&
      (lat < (latJ - latI) * (lng - lngI) / (lngJ - lngI) + latI)
    ) {
      inside = !inside;
    }
  }
  
  return inside;
}

function toRadians(degrees: number) {
  return degrees * (Math.PI / 180);
}
