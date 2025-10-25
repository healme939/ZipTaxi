import { Injectable, OnModuleInit } from '@nestjs/common';

// Временная заглушка для PrismaClient пока не установлен
class PrismaClient {
  async $connect() {
    console.log('📊 Prisma connected (mock)');
  }
  
  async $disconnect() {
    console.log('📊 Prisma disconnected (mock)');
  }
  
  $on(event: string, callback: () => void) {
    console.log(`📊 Prisma event: ${event} (mock)`);
  }
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
    console.log('📊 Подключение к базе данных установлено (mock)');
  }
}
