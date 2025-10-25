// AI:DOC-REF CONTEXT#api DECISIONS#nestjs-backend-2024-12-19 RULES#api-structure
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsObject, IsOptional, IsEnum } from 'class-validator';

export enum OrderType {
  PASSENGER = 'PASSENGER',
  CARGO = 'CARGO',
  DELIVERY = 'DELIVERY',
  SCHEDULED = 'SCHEDULED',
}

export class CreateOrderDto {
  @ApiProperty({ description: 'ID пользователя' })
  @IsString()
  userId: string;

  @ApiProperty({ description: 'ID водителя', required: false })
  @IsOptional()
  @IsString()
  driverId?: string;

  @ApiProperty({ description: 'Адрес отправления' })
  @IsString()
  fromAddress: string;

  @ApiProperty({ description: 'Координаты отправления', example: { lat: 55.7558, lng: 37.6176 } })
  @IsObject()
  fromPoint: { lat: number; lng: number };

  @ApiProperty({ description: 'Адрес назначения' })
  @IsString()
  toAddress: string;

  @ApiProperty({ description: 'Координаты назначения', example: { lat: 55.7558, lng: 37.6176 } })
  @IsObject()
  toPoint: { lat: number; lng: number };

  @ApiProperty({ description: 'Расстояние в метрах', required: false })
  @IsOptional()
  @IsNumber()
  distance?: number;

  @ApiProperty({ description: 'Время в пути в секундах', required: false })
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiProperty({ description: 'Цена поездки' })
  @IsNumber()
  price: number;

  @ApiProperty({ description: 'Тип заказа', enum: OrderType, default: OrderType.PASSENGER })
  @IsEnum(OrderType)
  @IsOptional()
  orderType?: OrderType;

  @ApiProperty({ description: 'Настройки заказа', required: false })
  @IsOptional()
  @IsObject()
  settings?: any;

  @ApiProperty({ description: 'Комментарий к заказу', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}
