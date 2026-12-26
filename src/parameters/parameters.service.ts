import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Parameter } from './entities/parameter.orm-entity';
import { DomainMapper } from './mappers/domain.mapper';
import { ParameterMapper } from './mappers/parameter.mapper';
import { State } from '../common/enums/state.enum';
import { CreateParameterDto } from './dto/create-parameter.dto';
import { UpdateParameterDto } from './dto/update-parameter.dto';
import { FilterDomainParameterDto } from './dto/filter-domain-parameter.dto';
import { ValueDescription } from './interfaces/value-description.interface';
import { ParameterResponse } from './interfaces/parameter-response.interface';
import { ParamDomain } from './enums/param-domain.enum';

@Injectable()
export class ParametersService {
  constructor(
    @InjectRepository(Parameter)
    private readonly parameterRepository: Repository<Parameter>,
  ) {}

  async create(
    createParameterDto: CreateParameterDto,
  ): Promise<ParameterResponse> {
    //Validar que el parametro no exista el mismo value en un dominio
    const { description, domain } = createParameterDto;
    // const param = await this.parameterModel.findOne({ name, domain }).exec();
    const param = await this.parameterRepository
      .createQueryBuilder('param')
      .where('UPPER(param.description) = :description', {
        description: description.toUpperCase(),
      })
      .andWhere('param.domain = :domain', { domain })
      .andWhere('param.audState = :audState', { audState: State.ACTIVE })
      .getOne();
    if (param) {
      throw new BadRequestException('El parámetro ya se encuentra registrado');
    }

    // const parameter = await new this.parameterModel(createParameterDto).save();
    const parameter = this.parameterRepository.create({
      ...createParameterDto,
    });
    await this.parameterRepository.save(parameter);
    return ParameterMapper.paramToResponse(parameter);
  }

  async findAll(): Promise<ParameterResponse[]> {
    // const parameter = await this.parameterModel.find().exec();
    const parameter = await this.parameterRepository.find({
      where: { audState: State.ACTIVE },
    });

    return ParameterMapper.paramListToResponse(parameter);
  }

  findOne(id: number) {
    return `This action returns a #${id} parameter`;
  }

  async findForDomain(
    filterForDomain: FilterDomainParameterDto,
  ): Promise<ParameterResponse[]> {
    const parameters = await this.parameterRepository.find({
      where: { domain: filterForDomain.domain, audState: State.ACTIVE },
    });

    if (!parameters || parameters.length === 0) {
      throw new NotFoundException(
        `parameter with domain: ${filterForDomain.domain} not found`,
      );
    }
    return ParameterMapper.paramListToResponse(parameters);
  }

  findDomains(): ValueDescription[] {
    return DomainMapper.domainToValueDescription();
  }

  async remove(value: number): Promise<ParameterResponse> {
    const parameter = await this.parameterRepository.findOneBy({
      value,
      audState: State.ACTIVE,
    });

    if (!parameter) {
      throw new NotFoundException(`Parameter with id ${value} not found`);
    }
    parameter.audState = State.DELETE;

    const updated = await this.parameterRepository.save(parameter);

    return ParameterMapper.paramToResponse(updated);
  }

  async update(value: number, paramDto: UpdateParameterDto) {
    const parameter = await this.parameterRepository.findOneBy({
      value,
      audState: State.ACTIVE,
    });

    if (!parameter) {
      throw new NotFoundException(`Parameter with id ${value} not found`);
    }

    const updated = await this.parameterRepository.save(
      this.parameterRepository.merge(parameter, paramDto),
    );

    return ParameterMapper.paramToResponse(updated);
  }

  async getValidParameter(
    value: number,
    domain: ParamDomain,
  ): Promise<Parameter> {
    const parameter = await this.parameterRepository.findOneBy({
      value,
      domain,
      isActive: true,
      audState: State.ACTIVE,
    });

    if (!parameter) {
      throw new BadRequestException(
        `El parámetro ${value} no existe, está inactivo o no pertenece al dominio ${domain}.`,
      );
    }

    return parameter;
  }
}
