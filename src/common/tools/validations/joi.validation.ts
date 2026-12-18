import * as Joi from 'joi';
export const JoiValidationSchema = Joi.object({
  MONGO_DB: Joi.required(),
  NAME_DB: Joi.required(),
  PORT: Joi.number().default(3000),
  SOURCE_DB: Joi.string().default('admin'),
  DB_HOST: Joi.string().default('localhost'),
  DB_PORT: Joi.number().default(15432),
  DB_USER: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().default('champxip-db'),
});
