import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('KitobShop API')
    .setDescription(
      'Учебный API KitobShop (NestJS).\n\n' +
        '🔑 Токены для кнопки Authorize (Bearer):\n' +
        '- ADMIN: `kitobshop-secret-token` (или значение ADMIN_TOKEN)\n' +
        '- USER (обычный пользователь): `kitobshop-user-token` (или значение USER_TOKEN)',
    )
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'token', description: 'Введите токен без слова Bearer' },
      'bearer',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`KitobShop API: http://localhost:${port}/api/v1`);
  console.log(`Swagger UI:    http://localhost:${port}/docs`);
  console.log(`Токен ADMIN: ${process.env.ADMIN_TOKEN || 'kitobshop-secret-token'}`);
  console.log(`Токен USER:  ${process.env.USER_TOKEN || 'kitobshop-user-token'}`);
}
bootstrap();
