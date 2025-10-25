// AI:DOC-REF CONTEXT#api DECISIONS#nestjs-backend-2024-12-19 RULES#api-structure
import { Controller, Get, Patch, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { DriversService } from './drivers.service';

@ApiTags('drivers')
@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get()
  @ApiOperation({ summary: 'Получить всех водителей' })
  @ApiResponse({ status: 200, description: 'Список водителей' })
  findAll() {
    return this.driversService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Получить активных водителей' })
  @ApiResponse({ status: 200, description: 'Список активных водителей' })
  findActive() {
    return this.driversService.findActive();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить водителя по ID' })
  @ApiParam({ name: 'id', description: 'ID водителя' })
  @ApiResponse({ status: 200, description: 'Водитель найден' })
  @ApiResponse({ status: 404, description: 'Водитель не найден' })
  findOne(@Param('id') id: string) {
    return this.driversService.findOne(id);
  }

  @Patch(':id/location')
  @ApiOperation({ summary: 'Обновить местоположение водителя' })
  @ApiParam({ name: 'id', description: 'ID водителя' })
  @ApiResponse({ status: 200, description: 'Местоположение обновлено' })
  updateLocation(
    @Param('id') id: string,
    @Body('lat') lat: number,
    @Body('lon') lon: number,
  ) {
    return this.driversService.updateLocation(id, lat, lon);
  }
}
