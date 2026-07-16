import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, RpcException } from '@nestjs/microservices';
import { AgenciesService } from './agencies.service';

// Salto 2/2 de la cadena síncrona TCP: recibe la petición reenviada por svc-auth.
@Controller()
export class AgenciesController {
  private readonly logger = new Logger(AgenciesController.name);

  constructor(private readonly agenciesService: AgenciesService) {}

  @MessagePattern({ cmd: 'agencies.findAll' })
  async findAll() {
    try {
      return await this.agenciesService.findAll();
    } catch (err) {
      this.logger.error(`Error consultando agencias: ${err.message}`);
      throw new RpcException('No se pudo consultar agencias');
    }
  }
}
