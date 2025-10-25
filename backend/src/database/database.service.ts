// AI:DOC-REF CONTEXT#api CONTEXT#models DECISIONS#file-database-2024-12-19 RULES#database-structure
import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface Order {
  id: string;
  userId: string;
  driverId: string | null;
  fromAddress: string;
  fromPoint: { lat: number; lng: number };
  toAddress: string;
  toPoint: { lat: number; lng: number };
  distance: number;
  duration: number;
  price: number;
  status: 'PENDING' | 'ACCEPTED' | 'STARTED' | 'COMPLETED' | 'CANCELLED';
  orderType: 'PASSENGER' | 'CARGO' | 'DELIVERY' | 'SCHEDULED';
  settings: any;
  comment?: string;
  createdAt: Date;
  updatedAt: Date;
  acceptedAt: Date | null;
  startedAt: Date | null;
  completedAt: Date | null;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  location: { lat: number; lon: number };
  status: 'OFFLINE' | 'ONLINE' | 'BUSY';
  carModel?: string;
  carColor?: string;
  carNumber?: string;
}

@Injectable()
export class DatabaseService {
  private readonly dataDir = path.join(process.cwd(), 'data');
  private readonly ordersFile = path.join(this.dataDir, 'orders.json');
  private readonly driversFile = path.join(this.dataDir, 'drivers.json');

  constructor() {
    this.ensureDataDirectory();
    this.initializeData();
  }

  private ensureDataDirectory() {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  private initializeData() {
    // Инициализируем файлы с данными если их нет
    if (!fs.existsSync(this.ordersFile)) {
      const initialOrders: Order[] = [
        {
          id: '1',
          userId: 'user1',
          driverId: 'driver1',
          fromAddress: 'ул. Ленина, 1',
          fromPoint: { lat: 55.753993, lng: 37.622093 },
          toAddress: 'Красная площадь, 1',
          toPoint: { lat: 55.7522, lng: 37.6156 },
          distance: 1500,
          duration: 300,
          price: 250,
          status: 'PENDING',
          orderType: 'PASSENGER',
          settings: { comfort: 'economy' },
          comment: 'Поторопитесь!',
          createdAt: new Date(),
          updatedAt: new Date(),
          acceptedAt: null,
          startedAt: null,
          completedAt: null,
        },
        {
          id: '2',
          userId: 'user2',
          driverId: null,
          fromAddress: 'ул. Пушкина, 10',
          fromPoint: { lat: 55.76, lng: 37.6 },
          toAddress: 'ул. Горького, 5',
          toPoint: { lat: 55.74, lng: 37.65 },
          distance: 5000,
          duration: 900,
          price: 500,
          status: 'PENDING',
          orderType: 'CARGO',
          settings: { cargoType: 'small' },
          comment: 'Хрупкий груз',
          createdAt: new Date(),
          updatedAt: new Date(),
          acceptedAt: null,
          startedAt: null,
          completedAt: null,
        },
      ];
      fs.writeFileSync(this.ordersFile, JSON.stringify(initialOrders, null, 2));
    }

    if (!fs.existsSync(this.driversFile)) {
      const initialDrivers: Driver[] = [
        {
          id: 'driver1',
          name: 'Иван Иванов',
          phone: '+79001234567',
          location: { lat: 55.753993, lon: 37.622093 },
          status: 'ONLINE',
          carModel: 'Hyundai Solaris',
          carColor: 'Белый',
          carNumber: 'А123ВЕ777',
        },
        {
          id: 'driver2',
          name: 'Петр Петров',
          phone: '+79007654321',
          location: { lat: 55.75, lon: 37.6 },
          status: 'OFFLINE',
          carModel: 'Kia Rio',
          carColor: 'Черный',
          carNumber: 'О456РТ199',
        },
      ];
      fs.writeFileSync(this.driversFile, JSON.stringify(initialDrivers, null, 2));
    }
  }

  // Orders methods
  async getOrders(): Promise<Order[]> {
    const data = fs.readFileSync(this.ordersFile, 'utf8');
    return JSON.parse(data);
  }

  async getOrderById(id: string): Promise<Order | null> {
    const orders = await this.getOrders();
    return orders.find(order => order.id === id) || null;
  }

  async createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    const orders = await this.getOrders();
    const newOrder: Order = {
      ...order,
      id: (orders.length + 1).toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    orders.push(newOrder);
    fs.writeFileSync(this.ordersFile, JSON.stringify(orders, null, 2));
    return newOrder;
  }

  async updateOrder(id: string, updates: Partial<Order>): Promise<Order | null> {
    const orders = await this.getOrders();
    const index = orders.findIndex(order => order.id === id);
    
    if (index === -1) return null;
    
    orders[index] = { ...orders[index], ...updates, updatedAt: new Date() };
    fs.writeFileSync(this.ordersFile, JSON.stringify(orders, null, 2));
    return orders[index];
  }

  async deleteOrder(id: string): Promise<boolean> {
    const orders = await this.getOrders();
    const filteredOrders = orders.filter(order => order.id !== id);
    
    if (filteredOrders.length === orders.length) return false;
    
    fs.writeFileSync(this.ordersFile, JSON.stringify(filteredOrders, null, 2));
    return true;
  }

  // Drivers methods
  async getDrivers(): Promise<Driver[]> {
    const data = fs.readFileSync(this.driversFile, 'utf8');
    return JSON.parse(data);
  }

  async getDriverById(id: string): Promise<Driver | null> {
    const drivers = await this.getDrivers();
    return drivers.find(driver => driver.id === id) || null;
  }

  async getActiveDrivers(): Promise<Driver[]> {
    const drivers = await this.getDrivers();
    return drivers.filter(driver => driver.status === 'ONLINE');
  }

  async updateDriverLocation(id: string, lat: number, lon: number): Promise<Driver | null> {
    const drivers = await this.getDrivers();
    const index = drivers.findIndex(driver => driver.id === id);
    
    if (index === -1) return null;
    
    drivers[index].location = { lat, lon };
    fs.writeFileSync(this.driversFile, JSON.stringify(drivers, null, 2));
    return drivers[index];
  }
}
