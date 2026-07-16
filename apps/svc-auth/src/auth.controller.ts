import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, RpcException } from '@nestjs/microservices';
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @MessagePattern({ cmd: 'auth.listAgencies' })
  async listAgencies() {
    try {
      return await this.authService.listAgenciesForCurrentUser();
    } catch (err) {
      this.logger.error(`Fallo en cadena síncrona: ${err.message}`);
      throw new RpcException(err.message || 'Error en svc-auth');
    }
  }
}
