import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';

type ValidationTarget = 'body' | 'query' | 'params';

function validateRequestPart<T>(target: ValidationTarget, schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      next(result.error);
      return;
    }

    if (target === 'query') {
      req.validatedQuery = result.data;
    } else if (target === 'params') {
      req.params = result.data as Request['params'];
    } else {
      req.body = result.data;
    }

    next();
  };
}

export const validateBody = <T>(schema: ZodSchema<T>) => validateRequestPart('body', schema);

export const validateQuery = <T>(schema: ZodSchema<T>) => validateRequestPart('query', schema);

export const validateParams = <T>(schema: ZodSchema<T>) => validateRequestPart('params', schema);
