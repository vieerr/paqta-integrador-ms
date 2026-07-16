import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    ClientsModule.register([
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
  controllers: [AuthController],
  providers: [AuthService],
})
export class AppModule {}
