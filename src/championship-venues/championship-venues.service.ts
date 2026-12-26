import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChampionshipVenue } from './entities/championship-venue.entity';

import { Championship } from 'src/championship/entities/championship.orm-entity';
import { Venue } from 'src/venues/entities/venue.entity';
import { CreateChampionshipVenueDto } from './dto/create-championship-venue.dto';
import { UpdateChampionshipVenueDto } from './dto/update-championship-venue.dto';
import { State } from 'src/common/enums/state.enum';
@Injectable()
export class ChampionshipVenuesService {
  constructor(
    @InjectRepository(ChampionshipVenue)
    private readonly championshipVenueRepository: Repository<ChampionshipVenue>,

    @InjectRepository(Championship)
    private readonly championshipRepository: Repository<Championship>,

    @InjectRepository(Venue)
    private readonly venueRepository: Repository<Venue>,
  ) {}
  async create(dto: CreateChampionshipVenueDto) {
    const championship = await this.championshipRepository.findOneBy({
      id: dto.championshipId,
      audState: State.ACTIVE,
    });

    if (!championship) {
      throw new NotFoundException('El campeonato no existe.');
    }

    const venue = await this.venueRepository.findOneBy({
      id: dto.venueId,
      isActive: true,
      audState: State.ACTIVE,
    });

    if (!venue) {
      throw new NotFoundException('La cancha no existe o está inactiva.');
    }

    const existing = await this.championshipVenueRepository.findOneBy({
      championship: { id: championship.id },
      venue: { id: venue.id },
    });

    if (existing) {
      throw new ConflictException('La cancha ya está asociada al campeonato.');
    }

    const entity = this.championshipVenueRepository.create({
      championship,
      venue,
      isActive: true,
      audState: State.ACTIVE,
    });

    return this.championshipVenueRepository.save(entity);
  }

  findAll() {
    return `This action returns all championshipVenues`;
  }

  findOne(id: number) {
    return `This action returns a #${id} championshipVenue`;
  }

  update(id: number, updateChampionshipVenueDto: UpdateChampionshipVenueDto) {
    return `This action updates a #${id} championshipVenue`;
  }

  remove(id: number) {
    return `This action removes a #${id} championshipVenue`;
  }
}
