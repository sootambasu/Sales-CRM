import { AppError } from './app-error';

export class ValidationError extends AppError {
    public readonly errors: Record<string, string[]>;

    constructor(errors: Record<string, string[]>) {
        super('Validation failed', 422, 'VALIDATION_ERROR');
        this.errors = errors;
    }
}
