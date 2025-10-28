import { NextRequest, NextResponse } from "next/server";
import { Order } from "@entities/order/model";

// Заглушка данных заказов
const mockOrders: Order[] = [
  {
    id: "order-1",
    userId: "user-1",
    driverId: null,
    fromAddress: "ул. Ленина, 15, Белово",
    fromPoint: { lat: 54.4150, lng: 86.3050 },
    toAddress: "ул. Пушкина, 42, Белово",
    toPoint: { lat: 54.4180, lng: 86.3100 },
    distance: 2.5,
    duration: 8,
    price: 150,
    status: "PENDING",
    orderType: "PASSENGER",
    settings: {
      type: "passenger",
      passenger: {
        comfort: "economy",
        hasLuggage: false,
        luggageSize: "small",
        needChildSeat: false,
        needWheelchairAccess: false,
      }
    },
    comment: "Позвонить за 5 минут до приезда",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    acceptedAt: null,
    startedAt: null,
    completedAt: null,
    city: "Белово",
    zoneId: "center",
    zoneName: "Центр"
  },
  {
    id: "order-2",
    userId: "user-2",
    driverId: null,
    fromAddress: "пр. Мира, 8, Белово",
    fromPoint: { lat: 54.4250, lng: 86.3150 },
    toAddress: "ул. Гагарина, 25, Белово",
    toPoint: { lat: 54.4280, lng: 86.3200 },
    distance: 3.2,
    duration: 12,
    price: 220,
    status: "PENDING",
    orderType: "PASSENGER",
    settings: {
      type: "passenger",
      passenger: {
        comfort: "comfort",
        hasLuggage: false,
        luggageSize: "small",
        needChildSeat: false,
        needWheelchairAccess: false,
      }
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    acceptedAt: null,
    startedAt: null,
    completedAt: null,
    city: "Белово",
    zoneId: "north",
    zoneName: "Север"
  },
  {
    id: "order-3",
    userId: "user-3",
    driverId: null,
    fromAddress: "ул. Советская, 33, Белово",
    fromPoint: { lat: 54.4050, lng: 86.3000 },
    toAddress: "ул. Комсомольская, 12, Белово",
    toPoint: { lat: 54.4080, lng: 86.3050 },
    distance: 1.8,
    duration: 6,
    price: 350,
    status: "PENDING",
    orderType: "PASSENGER",
    settings: {
      type: "passenger",
      passenger: {
        comfort: "business",
        hasLuggage: false,
        luggageSize: "small",
        needChildSeat: true,
        needWheelchairAccess: false,
      }
    },
    comment: "Пассажир с детской коляской",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    acceptedAt: null,
    startedAt: null,
    completedAt: null,
    city: "Белово",
    zoneId: "south",
    zoneName: "Юг"
  },
  {
    id: "order-4",
    userId: "user-4",
    driverId: null,
    fromAddress: "ул. Кирова, 45, Белово",
    fromPoint: { lat: 54.4350, lng: 86.3250 },
    toAddress: "ул. Ленина, 78, Белово",
    toPoint: { lat: 54.4380, lng: 86.3300 },
    distance: 4.1,
    duration: 15,
    price: 180,
    status: "PENDING",
    orderType: "CARGO",
    settings: {
      type: "cargo",
      cargo: {
        cargoType: "furniture",
        cargoWeight: 50,
        needLoadingHelp: true,
        needUnloadingHelp: true,
        isFragile: false
      }
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    acceptedAt: null,
    startedAt: null,
    completedAt: null,
    city: "Белово",
    zoneId: "east",
    zoneName: "Восток"
  },
  {
    id: "order-5",
    userId: "user-5",
    driverId: null,
    fromAddress: "ул. Победы, 12, Белово",
    fromPoint: { lat: 54.3950, lng: 86.2950 },
    toAddress: "ул. Мира, 67, Белово",
    toPoint: { lat: 54.3980, lng: 86.3000 },
    distance: 2.9,
    duration: 10,
    price: 120,
    status: "PENDING",
    orderType: "DELIVERY",
    settings: {
      type: "delivery",
      delivery: {
        deliveryType: "pickup_and_deliver",
        deliveryInstructions: "Забрать посылку и доставить"
      }
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    acceptedAt: null,
    startedAt: null,
    completedAt: null,
    city: "Белово",
    zoneId: "west",
    zoneName: "Запад"
  }
];

export async function GET() {
  return NextResponse.json(mockOrders);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const newOrder: Order = {
      id: `order-${Date.now()}`,
      userId: body.userId || "user-unknown",
      driverId: null,
      fromAddress: body.fromAddress,
      fromPoint: body.fromPoint,
      toAddress: body.toAddress,
      toPoint: body.toPoint,
      distance: body.distance || 0,
      duration: body.duration || 0,
      price: body.price || 0,
      status: "PENDING",
      orderType: body.orderType || "PASSENGER",
      settings: body.settings || {
        type: "passenger",
        passenger: {
          comfort: "economy",
          hasLuggage: false,
          luggageSize: "small",
          needChildSeat: false,
          needWheelchairAccess: false,
        }
      },
      comment: body.comment,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      acceptedAt: null,
      startedAt: null,
      completedAt: null,
      city: body.city || "Белово"
    };

    mockOrders.push(newOrder);
    
    return NextResponse.json(newOrder, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}