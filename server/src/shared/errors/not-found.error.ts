import { AppError } from './app-error';

export class NotFoundError extends AppError {
    constructor(entity: string, id: string) {
        super(`${entity} with ID '${id}' not found`, 404, 'NOT_FOUND');
    }
}
