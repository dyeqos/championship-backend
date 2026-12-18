import { Parameter } from '../entities/parameter.orm-entity';
import { ParameterResponse } from '../interfaces/parameter-response.interface';

export class ParameterMapper {
  static paramToResponse(parameter: Parameter): ParameterResponse {
    if (!parameter) return parameter;
    return {
      value: parameter.value,
      description: parameter.description,
      domain: parameter.domain,
      isActive: parameter.isActive ?? false,
    };
  }

  static paramListToResponse(parameters: Parameter[]): ParameterResponse[] {
    if (parameters.length === 0) return [];
    return parameters.map((parameter) => this.paramToResponse(parameter));
  }
}
