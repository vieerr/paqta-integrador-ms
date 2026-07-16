import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { catchError, firstValueFrom, throwError, timeout } from 'rxjs';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(@Inject('AGENCY_CLIENT') private readonly agencyClient: ClientProxy) {}

  // Salto 1/2 de la cadena síncrona: valida sesión (simulado) y reenvía por TCP a svc-agency.
  async listAgenciesForCurrentUser() {
    this.logger.log('Sesión validada, reenviando a svc-agency (salto 2/2)');
    return firstValueFrom(
      this.agencyClient.send({ cmd: 'agencies.findAll' }, {}).pipe(
        timeout(5000),
        catchError((err) => {
          this.logger.error(`svc-agency no respondió: ${err.message}`);
          return throwError(() => new RpcException('svc-agency no disponible'));
        }),
      ),
    );
  }
}
