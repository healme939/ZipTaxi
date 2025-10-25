// AI:DOC-REF CONTEXT#api DECISIONS#nestjs-backend-2024-12-19 RULES#api-structure
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderType } from './dto/create-order.dto';
import { DatabaseService, Order } from '../database/database.service';

@Injectable()
export class OrdersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const newOrder = {
      userId: createOrderDto.userId,
      driverId: createOrderDto.driverId || null,
      fromAddress: createOrderDto.fromAddress,
      fromPoint: createOrderDto.fromPoint,
      toAddress: createOrderDto.toAddress,
      toPoint: createOrderDto.toPoint,
      distance: createOrderDto.distance || 0,
      duration: createOrderDto.duration || 0,
      price: createOrderDto.price,
      status: 'PENDING' as const,
      orderType: (createOrderDto.orderType || 'PASSENGER') as 'PASSENGER' | 'CARGO' | 'DELIVERY' | 'SCHEDULED',
      settings: createOrderDto.settings || {},
      comment: createOrderDto.comment,
      acceptedAt: null,
      startedAt: null,
      completedAt: null,
    };
    
    return await this.databaseService.createOrder(newOrder);
  }

  async findAll(): Promise<Order[]> {
    return await this.databaseService.getOrders();
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.databaseService.getOrderById(id);
    if (!order) {
      throw new NotFoundException(`Заказ с ID ${id} не найден`);
    }
    return order;
  }

  async findByStatus(status: string): Promise<Order[]> {
    const orders = await this.databaseService.getOrders();
    return orders.filter(order => order.status === status);
  }

  async acceptOrder(id: string, driverId: string): Promise<Order> {
    const order = await this.findOne(id);
    
    if (order.status !== 'PENDING') {
      throw new Error('Заказ уже принят или не может быть принят');
    }

    const updates = {
      driverId,
      status: 'ACCEPTED' as const,
      acceptedAt: new Date(),
    };

    const updatedOrder = await this.databaseService.updateOrder(id, updates);
    if (!updatedOrder) {
      throw new NotFoundException(`Заказ с ID ${id} не найден`);
    }

    return updatedOrder;
  }

  async startOrder(id: string): Promise<Order> {
    const order = await this.findOne(id);
    
    if (order.status !== 'ACCEPTED') {
      throw new Error('Заказ должен быть принят перед началом');
    }

    const updates = {
      status: 'STARTED' as const,
      startedAt: new Date(),
    };

    const updatedOrder = await this.databaseService.updateOrder(id, updates);
    if (!updatedOrder) {
      throw new NotFoundException(`Заказ с ID ${id} не найден`);
    }

    return updatedOrder;
  }

  async completeOrder(id: string): Promise<Order> {
    const order = await this.findOne(id);
    
    if (order.status !== 'STARTED') {
      throw new Error('Заказ должен быть в процессе выполнения');
    }

    const updates = {
      status: 'COMPLETED' as const,
      completedAt: new Date(),
    };

    const updatedOrder = await this.databaseService.updateOrder(id, updates);
    if (!updatedOrder) {
      throw new NotFoundException(`Заказ с ID ${id} не найден`);
    }

    return updatedOrder;
  }

  async cancelOrder(id: string): Promise<Order> {
    const order = await this.findOne(id);
    
    if (order.status === 'COMPLETED') {
      throw new Error('Завершенный заказ нельзя отменить');
    }

    const updates = {
      status: 'CANCELLED' as const,
    };

    const updatedOrder = await this.databaseService.updateOrder(id, updates);
    if (!updatedOrder) {
      throw new NotFoundException(`Заказ с ID ${id} не найден`);
    }

    return updatedOrder;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto): Promise<Order> {
    const updates = {
      ...updateOrderDto,
    };

    const updatedOrder = await this.databaseService.updateOrder(id, updates);
    if (!updatedOrder) {
      throw new NotFoundException(`Заказ с ID ${id} не найден`);
    }

    return updatedOrder;
  }

  async remove(id: string): Promise<void> {
    const success = await this.databaseService.deleteOrder(id);
    if (!success) {
      throw new NotFoundException(`Заказ с ID ${id} не найден`);
    }
  }
}