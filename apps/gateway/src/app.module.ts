import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AppController } from './app.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'AUTH_CLIENT',
        transport: Transport.TCP,
        options: {
          host: process.env.SVC_AUTH_HOST || 'localhost',
          port: Number(process.env.SVC_AUTH_PORT) || 3001,
        },
      },
      {
        name: 'AGENCY_CLIENT',
        transport: Transport.TCP,
        options: {
          host: process.env.SVC_AGENCY_HOST || 'localhost',
          port: Number(process.env.SVC_AGENCY_PORT) || 3002,
        },
      },
    ]),
  ],
  controllers: [AppController],
})
export class AppModule {}
