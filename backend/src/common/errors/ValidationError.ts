import { ApplicationError } from './ApplicationError';

/**
 * Error thrown when validation fails
 */
export class ValidationError extends ApplicationError {
  public readonly details?: unknown;

  constructor(message: string, details?: unknown) {
    super(message, 400);
    this.details = details;
  }

  toJSON() {
    const base = super.toJSON();
    return this.details
      ? { ...base, details: this.details }
      : base;
  }
}
