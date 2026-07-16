import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotificationsService } from './notifications.service';

@Controller()
export class NotificationsController {
  private readonly logger = new Logger(NotificationsController.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  // Consumidor del camino ASÍNCRONO: procesa el evento sin bloquear al emisor (svc-agency).
  @EventPattern('proposal.created')
  async handleProposalCreated(
    @Payload() data: { proposalId: string; title: string; agencyId: string },
  ) {
    try {
      await this.notificationsService.notify(data);
    } catch (err) {
      this.logger.error(`Error procesando evento proposal.created: ${err.message}`);
    }
  }
}
