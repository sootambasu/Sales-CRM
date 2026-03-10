// ─── Schema Engine Routes ─────────────────────────────────────────────────────

import { Router } from 'express';
import { SchemaEngineController } from './schema-engine.controller';

export function createSchemaEngineRoutes(controller: SchemaEngineController): Router {
    const router = Router();

    // Object CRUD
    router.get('/objects', controller.listObjects);
    router.get('/objects/:apiName', controller.getObject);
    router.post('/objects', controller.createObject);
    router.patch('/objects/:apiName', controller.updateObject);

    // Field CRUD (scoped to object)
    router.get('/objects/:objectApiName/fields', controller.listFields);
    router.post('/objects/:objectApiName/fields', controller.createField);
    router.patch('/objects/:objectApiName/fields/:fieldApiName', controller.updateField);

    // Picklists
    router.get('/picklists', controller.listPicklists);
    router.post('/picklists', controller.createPicklist);

    // Relationships
    router.get('/objects/:objectApiName/relationships', controller.listRelationships);
    router.post('/relationships', controller.createRelationship);

    // Validation Rules
    router.get('/objects/:objectApiName/validation-rules', controller.listValidationRules);
    router.post('/objects/:objectApiName/validation-rules', controller.createValidationRule);

    // Schema Resolution
    router.get('/resolve/:objectApiName', controller.resolveSchema);

    // Record Validation
    router.post('/validate/:objectApiName', controller.validateRecord);

    return router;
}
