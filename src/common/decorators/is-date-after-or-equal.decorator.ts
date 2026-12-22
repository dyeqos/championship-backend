import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import { parse, isAfter, isEqual, isValid } from 'date-fns';

const DATE_FORMAT = 'dd/MM/yyyy';

export function IsDateAfterOrEqual(
  property: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isDateAfterOrEqual',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [property],
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          // Si no viene el valor, no validamos aquí (deja que @IsOptional actúe)
          if (value === undefined || value === null) return true;

          const relatedPropertyName = args.constraints[0] as string;
          const relatedValue: unknown = (
            args.object as Record<string, unknown>
          )[relatedPropertyName];

          // Si la fecha de inicio no existe o es inválida, no bloqueamos
          if (
            !relatedValue ||
            typeof value !== 'string' ||
            typeof relatedValue !== 'string'
          ) {
            return true;
          }

          const dateValue = parse(value, DATE_FORMAT, new Date());
          const relatedDate = parse(relatedValue, DATE_FORMAT, new Date());

          if (!isValid(dateValue) || !isValid(relatedDate)) return true;

          return (
            isEqual(dateValue, relatedDate) || isAfter(dateValue, relatedDate)
          );
        },
        defaultMessage(args: ValidationArguments) {
          const relatedPropertyName = args.constraints[0] as string;
          return `${args.property} debe ser igual o mayor que ${relatedPropertyName}`;
        },
      },
    });
  };
}
