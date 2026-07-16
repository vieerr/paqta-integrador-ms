import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientProxy } from '@nestjs/microservices';
import { Proposal } from './proposal.entity';

@Injectable()
export class ProposalsService {
  private readonly logger = new Logger(ProposalsService.name);

  constructor(
    @InjectRepository(Proposal) private readonly proposalRepo: Repository<Proposal>,
    @Inject('EVENTS_CLIENT') private readonly eventsClient: ClientProxy,
  ) {}

  async create(title: string, agencyId: string): Promise<Proposal> {
    const proposal = await this.proposalRepo.save(
      this.proposalRepo.create({ title, agencyId }),
    );

    // Camino ASÍNCRONO: publica el evento y NO espera a que svc-notifications lo procese.
    this.eventsClient.emit('proposal.created', {
      proposalId: proposal.id,
      title: proposal.title,
      agencyId: proposal.agencyId,
    });
    this.logger.log(`Evento proposal.created emitido para propuesta ${proposal.id}`);

    return proposal;
  }
}
