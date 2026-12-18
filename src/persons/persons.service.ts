import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Person } from 'src/persons/entities/person.orm-entity';
import { PersonMapper } from './mappers/persons.mapper';
import { State } from 'src/common/enums/state.enum';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';

@Injectable()
export class PersonsService {
  constructor(
    @InjectRepository(Person)
    private readonly personRepository: Repository<Person>,
  ) {}

  async create(createUserDto: CreatePersonDto) {
    await this.validateUser(createUserDto.numberIdentifier);
    const person = this.personRepository.create(createUserDto);
    await this.personRepository.save(person);
    return PersonMapper.personToResponse(person);
  }

  async findOne(id: number) {
    const person = await this.personRepository.findOne({
      where: { id, audState: State.ACTIVE },
    });
    if (!person) throw new NotFoundException('Persona no encontrada');
    return PersonMapper.personToResponse(person);
  }

  async findByNumberIdentifier(numberIdentifier: number) {
    const person = await this.personRepository.findOne({
      where: { numberIdentifier, audState: State.ACTIVE },
    });
    if (!person) throw new NotFoundException('Persona no encontrada');
    return PersonMapper.personToResponse(person);
  }

  async update(id: number, updatePersonDto: UpdatePersonDto) {
    await this.personRepository.update(id, updatePersonDto);
    const person = await this.personRepository.findOne({
      where: { id, audState: State.ACTIVE },
    });
    if (!person) throw new NotFoundException('Persona no encontrada');
    return PersonMapper.personToResponse(person);
  }

  private async validateUser(numberIdentifier: number) {
    const person = await this.personRepository.findOne({
      where: { numberIdentifier, audState: State.ACTIVE },
    });
    if (person)
      throw new BadRequestException('Número de identificación ya registrado');
  }
}
