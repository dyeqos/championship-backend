import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';
import { parseISO, isValid, isEqual, isAfter } from 'date-fns';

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
          if (value === undefined || value === null) return true;

          const relatedPropertyName = args.constraints[0] as string;
          const relatedValue: unknown = (
            args.object as Record<string, unknown>
          )[relatedPropertyName];

          if (
            !relatedValue ||
            typeof value !== 'string' ||
            typeof relatedValue !== 'string'
          ) {
            return true;
          }

          const dateValue = parseISO(value);
          const relatedDate = parseISO(relatedValue);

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
