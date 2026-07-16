import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './notification.entity';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(Notification) private readonly notificationRepo: Repository<Notification>,
  ) {}

  async notify(data: { proposalId: string; title: string; agencyId: string }) {
    const notification = await this.notificationRepo.save(
      this.notificationRepo.create({
        proposalId: data.proposalId,
        message: `Nueva propuesta "${data.title}" registrada para la agencia ${data.agencyId}`,
      }),
    );
    this.logger.log(`Notificación persistida: ${notification.id}`);
    return notification;
  }
}
