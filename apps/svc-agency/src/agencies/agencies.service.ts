import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Agency } from './agency.entity';

@Injectable()
export class AgenciesService {
  constructor(
    @InjectRepository(Agency) private readonly agencyRepo: Repository<Agency>,
  ) {}

  async findAll(): Promise<Agency[]> {
    const count = await this.agencyRepo.count();
    if (count === 0) {
      await this.agencyRepo.save(
        this.agencyRepo.create({ name: 'Agencia Demo Paqta', ruc: '0999999999001' }),
      );
    }
    return this.agencyRepo.find();
  }
}
