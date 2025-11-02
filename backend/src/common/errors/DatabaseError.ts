import { ApplicationError } from './ApplicationError';

/**
 * Error thrown when database operations fail
 */
export class DatabaseError extends ApplicationError {
  public readonly operation: string;

  constructor(operation: string, message: string = 'Database operation failed') {
    super(message, 500);
    this.operation = operation;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      operation: this.operation,
    };
  }
}
