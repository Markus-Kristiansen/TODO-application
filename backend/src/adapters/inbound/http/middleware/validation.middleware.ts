import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

type ValidationTarget = 'body' | 'query' | 'params';

export function validate<T extends ZodSchema>(
  schema: T,
  target: ValidationTarget = 'body'
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validated = schema.parse(req[target]);
      req[target] = validated;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
        }));

        res.status(400).json({
          error: 'Validation failed',
          details: errors,
        });
        return;
      }

      next(error);
    }
  };
}

export const validateBody = <T extends ZodSchema>(schema: T) =>
  validate(schema, 'body');

export const validateQuery = <T extends ZodSchema>(schema: T) =>
  validate(schema, 'query');

export const validateParams = <T extends ZodSchema>(schema: T) =>
  validate(schema, 'params');
