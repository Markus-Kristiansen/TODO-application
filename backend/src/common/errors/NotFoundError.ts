import { ApplicationError } from './ApplicationError';

/**
 * Error thrown when a requested resource is not found
 */
export class NotFoundError extends ApplicationError {
  constructor(resource: string, identifier?: string) {
    const message = identifier
      ? `${resource} with identifier '${identifier}' not found`
      : `${resource} not found`;

    super(message, 404);
  }
}
