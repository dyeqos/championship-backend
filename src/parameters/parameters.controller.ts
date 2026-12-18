import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ParametersService } from './parameters.service';
import { CreateParameterDto } from './dto/create-parameter.dto';
import { UpdateParameterDto } from './dto/update-parameter.dto';
import { FilterDomainParameterDto } from './dto/filter-domain-parameter.dto';

@Controller('parameters')
export class ParametersController {
  constructor(private readonly parametersService: ParametersService) {}

  @Post()
  create(@Body() createParameterDto: CreateParameterDto) {
    return this.parametersService.create(createParameterDto);
  }

  @Get()
  findForDomain(@Query() filterForDomain: FilterDomainParameterDto) {
    return this.parametersService.findForDomain(filterForDomain);
  }

  @Get('all')
  findAll() {
    return this.parametersService.findAll();
  }

  @Get('domains')
  findDomains() {
    return this.parametersService.findDomains();
  }

  @Get()
  findOne(@Param(':value', ParseIntPipe) value: number) {
    return this.parametersService.findOne(value);
  }

  @Patch(':value')
  update(
    @Param('value', ParseIntPipe) value: number,
    @Body() updateParameterDto: UpdateParameterDto,
  ) {
    return this.parametersService.update(value, updateParameterDto);
  }

  @Delete(':value')
  remove(@Param('value', ParseIntPipe) value: number) {
    return this.parametersService.remove(value);
  }
}
