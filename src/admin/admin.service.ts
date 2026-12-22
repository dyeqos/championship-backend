import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { encryptPassword } from 'src/common/tools/utils/encrypt.util';
import { User } from 'src/users/entities/user.orm-entity';
import { Person } from 'src/persons/entities/person.orm-entity';
import { Parameter } from 'src/parameters/entities/parameter.orm-entity';
import { Gender } from 'src/common/enums/gender.enum';
import { ValidRoles } from 'src/auth/enum/valid-roles.enum';
import { ParamDomain } from 'src/parameters/enums/param-domain.enum';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Person)
    private readonly personRepository: Repository<Person>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Parameter)
    private readonly parameterRepository: Repository<Parameter>,
  ) {}

  async seed() {
    const users = await this.userRepository.find();
    if (users.length > 0)
      throw new InternalServerErrorException('No se puede ejecutar SEED');
    const parameters = await this.parameterRepository.find();
    if (parameters.length > 0)
      throw new InternalServerErrorException('No se puede ejecutar SEED');
    //Crear Persona
    const person = this.personRepository.create({
      firstName: 'Diego Mijail',
      lastName: 'Calvi',
      secondLastName: 'Luna',
      numberIdentifier: 6769227,
      birthdate: new Date(1991, 9, 28),
      gender: Gender.MALE,
    });
    await this.personRepository.save(person);

    //Crear Usuario
    const user = this.userRepository.create({
      email: 'dyeqos@gmail.com',
      password: encryptPassword('Abc123'),
      person,
      roles: [ValidRoles.SUPER_ADMIN],
    });
    await this.userRepository.save(user);
    //Parámetros Seed

    await this.parameterRepository.save([
      {
        domain: ParamDomain.CHAMPIONSHIP,
        description: 'Campo deportivo Petofi',
      },
      {
        domain: ParamDomain.CATEGORY,
        description: 'Senior',
      },
      {
        domain: ParamDomain.COLOR,
        description: 'Negro',
      },
      {
        domain: ParamDomain.COLOR,
        description: 'Azul',
      },
    ]);

    return `Seed Ejecutado`;
  }
}
