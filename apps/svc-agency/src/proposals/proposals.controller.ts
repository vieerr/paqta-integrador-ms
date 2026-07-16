import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { ProposalsService } from './proposals.service';

@Controller()
export class ProposalsController {
  private readonly logger = new Logger(ProposalsController.name);

  constructor(private readonly proposalsService: ProposalsService) {}

  @MessagePattern({ cmd: 'proposals.create' })
  async create(@Payload() data: { title: string; agencyId: string }) {
    try {
      return await this.proposalsService.create(data.title, data.agencyId);
    } catch (err) {
      this.logger.error(`Error creando propuesta: ${err.message}`);
      throw new RpcException('No se pudo crear la propuesta');
    }
  }
}
