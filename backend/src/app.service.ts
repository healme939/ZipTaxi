import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return '🚗 ZipTaxi Backend API работает!';
  }
}

