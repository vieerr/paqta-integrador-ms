import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.TCP,
    options: {
      host: '0.0.0.0',
      port: Number(process.env.PORT) || 3001,
    },
  });
  await app.listen();
  console.log(`[svc-auth] TCP microservice escuchando en puerto ${process.env.PORT || 3001}`);
}
bootstrap();
