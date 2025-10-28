import { NextRequest, NextResponse } from "next/server";
import { CityZones } from "@entities/order/model";

// Заглушка данных зон для разных городов
const citiesZones: Record<string, CityZones> = {
  "Белово": {
    city: "Белово",
    zones: [
      {
        id: "center",
        name: "Центр",
        polygon: [
          { lat: 54.4200, lng: 86.3000 },
          { lat: 54.4200, lng: 86.3200 },
          { lat: 54.4100, lng: 86.3200 },
          { lat: 54.4100, lng: 86.3000 }
        ]
      },
      {
        id: "north",
        name: "Север",
        polygon: [
          { lat: 54.4300, lng: 86.3000 },
          { lat: 54.4300, lng: 86.3200 },
          { lat: 54.4200, lng: 86.3200 },
          { lat: 54.4200, lng: 86.3000 }
        ]
      },
      {
        id: "south",
        name: "Юг",
        polygon: [
          { lat: 54.4100, lng: 86.3000 },
          { lat: 54.4100, lng: 86.3200 },
          { lat: 54.4000, lng: 86.3200 },
          { lat: 54.4000, lng: 86.3000 }
        ]
      }
    ]
  },
  "Москва": {
    city: "Москва",
    zones: [
      {
        id: "center",
        name: "Центр",
        polygon: [
          { lat: 55.7600, lng: 37.6000 },
          { lat: 55.7600, lng: 37.6500 },
          { lat: 55.7400, lng: 37.6500 },
          { lat: 55.7400, lng: 37.6000 }
        ]
      },
      {
        id: "north",
        name: "Север",
        polygon: [
          { lat: 55.7800, lng: 37.6000 },
          { lat: 55.7800, lng: 37.6500 },
          { lat: 55.7600, lng: 37.6500 },
          { lat: 55.7600, lng: 37.6000 }
        ]
      }
    ]
  }
};

export async function GET(
  request: NextRequest,
  { params }: { params: { city: string } }
) {
  const { city } = params;
  
  // Имитируем задержку API
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const zones = citiesZones[city];
  
  if (!zones) {
    return NextResponse.json(
      { error: "Город не найден" },
      { status: 404 }
    );
  }
  
  return NextResponse.json(zones);
}
