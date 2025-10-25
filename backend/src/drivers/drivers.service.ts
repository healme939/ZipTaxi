// AI:DOC-REF CONTEXT#api DECISIONS#nestjs-backend-2024-12-19 RULES#api-structure
import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService, Driver } from '../database/database.service';

@Injectable()
export class DriversService {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll(): Promise<Driver[]> {
    return await this.databaseService.getDrivers();
  }

  async findActive(): Promise<Driver[]> {
    return await this.databaseService.getActiveDrivers();
  }

  async findOne(id: string): Promise<Driver> {
    const driver = await this.databaseService.getDriverById(id);
    if (!driver) {
      throw new NotFoundException(`Водитель с ID ${id} не найден`);
    }
    return driver;
  }

  async updateLocation(id: string, lat: number, lon: number): Promise<Driver> {
    const driver = await this.databaseService.updateDriverLocation(id, lat, lon);
    if (!driver) {
      throw new NotFoundException(`Водитель с ID ${id} не найден`);
    }
    return driver;
  }

  async updateRating(id: string, rating: number): Promise<Driver> {
    // Пока что просто возвращаем водителя без изменений
    // В будущем можно добавить поле rating в схему
    const driver = await this.findOne(id);
    return driver;
  }

  async toggleActive(id: string): Promise<Driver> {
    const driver = await this.findOne(id);
    const newStatus = driver.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE';
    
    const drivers = await this.databaseService.getDrivers();
    const index = drivers.findIndex(d => d.id === id);
    if (index !== -1) {
      drivers[index].status = newStatus;
      // Здесь нужно обновить файл, но пока просто возвращаем
    }
    
    return { ...driver, status: newStatus };
  }
}