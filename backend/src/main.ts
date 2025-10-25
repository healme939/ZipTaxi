// AI:DOC-REF CONTEXT#api DECISIONS#nestjs-backend-2024-12-19 RULES#api-structure
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Включаем CORS для фронтенда
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  });

  // Включаем валидацию
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
  }));

  // Настройка Swagger
  const config = new DocumentBuilder()
    .setTitle('ZipTaxi API')
    .setDescription('API для приложения ZipTaxi')
    .setVersion('1.0')
    .addTag('orders')
    .addTag('drivers')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);
  
  console.log(`🚗 ZipTaxi Backend запущен на порту ${port}`);
  console.log(`📚 Swagger документация: http://localhost:${port}/api`);
}

bootstrap();
