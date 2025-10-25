import { NextRequest, NextResponse } from "next/server";
import { Order } from "@/types/orders";

// Заглушка данных заказов
const mockOrders: Order[] = [
  {
    id: "order-1",
    city: "Белово",
    pickup: {
      address: "ул. Ленина, 15, Белово",
      lat: 54.4150,
      lng: 86.3050
    },
    dropoff: {
      address: "ул. Пушкина, 42, Белово",
      lat: 54.4180,
      lng: 86.3100
    },
    payment: "cash",
    fareClass: "economy",
    priceEstimate: 150,
    note: "Позвонить за 5 минут до приезда",
    zoneId: "center",
    zoneName: "Центр",
    createdAt: new Date().toISOString(),
    status: "active"
  },
  {
    id: "order-2",
    city: "Белово",
    pickup: {
      address: "пр. Мира, 8, Белово",
      lat: 54.4250,
      lng: 86.3150
    },
    dropoff: {
      address: "ул. Гагарина, 25, Белово",
      lat: 54.4280,
      lng: 86.3200
    },
    payment: "card",
    fareClass: "comfort",
    priceEstimate: 220,
    zoneId: "north",
    zoneName: "Север",
    createdAt: new Date().toISOString(),
    status: "active"
  },
  {
    id: "order-3",
    city: "Белово",
    pickup: {
      address: "ул. Советская, 33, Белово",
      lat: 54.4050,
      lng: 86.3000
    },
    dropoff: {
      address: "ул. Комсомольская, 12, Белово",
      lat: 54.4080,
      lng: 86.3050
    },
    payment: "cash",
    fareClass: "business",
    priceEstimate: 350,
    note: "Пассажир с детской коляской",
    zoneId: "south",
    zoneName: "Юг",
    createdAt: new Date().toISOString(),
    status: "active"
  },
  {
    id: "order-4",
    city: "Белово",
    pickup: {
      address: "ул. Кирова, 7, Белово",
      lat: 54.4200,
      lng: 86.3080
    },
    dropoff: {
      address: "ул. Маяковского, 18, Белово",
      lat: 54.4220,
      lng: 86.3120
    },
    payment: "card",
    fareClass: "economy",
    priceEstimate: 120,
    zoneId: "center",
    zoneName: "Центр",
    createdAt: new Date().toISOString(),
    status: "active"
  },
  {
    id: "order-5",
    city: "Белово",
    pickup: {
      address: "ул. Октябрьская, 55, Белово",
      lat: 54.4300,
      lng: 86.3180
    },
    dropoff: {
      address: "ул. Первомайская, 22, Белово",
      lat: 54.4320,
      lng: 86.3220
    },
    payment: "cash",
    fareClass: "comfort",
    priceEstimate: 180,
    zoneId: "north",
    zoneName: "Север",
    createdAt: new Date().toISOString(),
    status: "active"
  }
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city");
  
  // Имитируем задержку API
  await new Promise(resolve => setTimeout(resolve, 800));
  
  if (!city) {
    return NextResponse.json(
      { error: "Параметр city обязателен" },
      { status: 400 }
    );
  }
  
  // Фильтруем заказы по городу
  const cityOrders = mockOrders.filter(order => order.city === city);
  
  return NextResponse.json(cityOrders);
}
