import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { encryptPassword } from 'src/common/tools/utils/encrypt.util';
import { Person } from 'src/persons/entities/person.orm-entity';
import { User } from './entities/user.orm-entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserMapper } from './mappers/user.mapper';
import { State } from 'src/common/enums/state.enum';
import { CreateUser } from './interfaces/create-user-response.interface';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Person)
    private readonly personRepository: Repository<Person>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<CreateUser> {
    const { email, password, ...personData } = createUserDto;
    await this.validateUser(personData.numberIdentifier, email);
    try {
      const person = this.personRepository.create(personData);
      await this.personRepository.save(person);

      const userData = {
        email: email.toLowerCase(),
        password: encryptPassword(password),
        person: { id: person.id },
      };
      const user = this.userRepository.create(userData);

      await this.userRepository.save(user);

      if (user?.id) return { isCreated: true };
      return { isCreated: false };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('Revise los logs');
    }
  }

  private async validateUser(numberIdentifier: number, email: string) {
    const person = await this.personRepository.findOne({
      where: { numberIdentifier, audState: State.ACTIVE },
    });
    if (person)
      throw new BadRequestException('Número de identificación ya registrado');
    await this.validateEmailNotDuplicated(email);
  }

  private async validateEmailNotDuplicated(email: string) {
    const user = await this.userRepository.findOne({
      where: { email, audState: State.ACTIVE },
    });
    if (user) throw new BadRequestException('Email ya registrado');
  }

  async findAll() {
    const persons = await this.userRepository.find({
      where: { audState: State.ACTIVE },
    });
    return UserMapper.userListToResponse(persons);
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    console.log(updateUserDto);
    return `This action updates a #${id}  user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
