import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Logger,
  Post,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, firstValueFrom, throwError, timeout } from 'rxjs';

// API Gateway: único punto de entrada HTTP. Aplica el patrón API Gateway / Proxy
// hacia los microservicios TCP internos (svc-auth, svc-agency).
@Controller('api')
export class AppController {
  private readonly logger = new Logger(AppController.name);

  constructor(
    @Inject('AUTH_CLIENT') private readonly authClient: ClientProxy,
    @Inject('AGENCY_CLIENT') private readonly agencyClient: ClientProxy,
  ) {}

  // Camino SÍNCRONO (TCP, 2 saltos encadenados): Gateway -> svc-auth -> svc-agency.
  @Get('agencies')
  async getAgencies() {
    try {
      return await firstValueFrom(
        this.authClient.send({ cmd: 'auth.listAgencies' }, {}).pipe(
          timeout(5000),
          catchError((err) => {
            this.logger.error(`Cadena síncrona rota: ${err.message}`);
            return throwError(
              () =>
                new HttpException(
                  'Cadena síncrona falló: un servicio downstream no respondió',
                  HttpStatus.SERVICE_UNAVAILABLE,
                ),
            );
          }),
        ),
      );
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new HttpException('Error interno', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // Camino ASÍNCRONO: crea la propuesta en svc-agency, que emite un evento Redis
  // sin esperar a que svc-notifications lo procese (desacoplamiento en el tiempo).
  @Post('proposals')
  async createProposal(@Body() body: { title: string; agencyId: string }) {
    try {
      return await firstValueFrom(
        this.agencyClient.send({ cmd: 'proposals.create' }, body).pipe(
          timeout(5000),
          catchError((err) => {
            this.logger.error(`No se pudo crear la propuesta: ${err.message}`);
            return throwError(
              () => new HttpException('No se pudo crear la propuesta', HttpStatus.BAD_GATEWAY),
            );
          }),
        ),
      );
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new HttpException('Error interno', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
