import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApplicationError, ValidationError } from '../../../../common/errors';
import { logger } from '../../../../common/logger';

/**
 * Global error handling middleware
 * Must be defined with 4 parameters to be recognized as error handler
 */
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Log the error
  logger.error({
    err,
    type: 'error',
    method: req.method,
    url: req.url,
    message: err.message,
  });

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const validationError = new ValidationError(
      'Validation failed',
      err.errors.map((e) => ({
        field: e.path.join('.'),
        code: e.code,
        message: e.message,
      }))
    );

    res.status(400).json({
      error: validationError.message,
      details: validationError.details,
    });
    return;
  }

  // Handle custom application errors
  if (err instanceof ApplicationError) {
    const response: Record<string, unknown> = {
      error: err.message,
    };

    // Include additional details if available
    if ('details' in err && err.details) {
      response.details = err.details;
    }

    // Include stack trace in development
    if (process.env.NODE_ENV === 'development' && err.stack) {
      response.stack = err.stack;
    }

    res.status(err.statusCode).json(response);
    return;
  }

  // Handle unknown errors (don't expose internal details)
  const statusCode = 500;
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && err.stack && { stack: err.stack }),
  });
};
