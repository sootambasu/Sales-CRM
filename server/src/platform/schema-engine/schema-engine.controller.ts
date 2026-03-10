// ─── Schema Engine Controller ─────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import { SchemaEngineService } from './schema-engine.service';

export class SchemaEngineController {
    constructor(private readonly service: SchemaEngineService) { }

    // ── Objects ──────────────────────────────────────────────────────────────
    listObjects = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listObjects(req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    getObject = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getObject(req.params.apiName, req.tenantId!);
            if (!data) return res.status(404).json({ success: false, error: 'Not found' });
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    createObject = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createObject({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    updateObject = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.updateObject(req.params.apiName, req.tenantId!, req.body);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    // ── Fields ───────────────────────────────────────────────────────────────
    listFields = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listFields(req.params.objectApiName, req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    createField = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createField(
                { ...req.body, objectApiName: req.params.objectApiName, tenantId: req.tenantId! },
                req.user?.id || 'system'
            );
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    updateField = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.updateField(
                req.params.objectApiName, req.params.fieldApiName, req.tenantId!, req.body
            );
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    // ── Picklists ────────────────────────────────────────────────────────────
    listPicklists = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listPicklists(req.tenantId!);
            res.json({ success: true, ...data });
        } catch (err) { next(err); }
    };

    createPicklist = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createPicklist({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    // ── Relationships ────────────────────────────────────────────────────────
    listRelationships = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listRelationships(req.params.objectApiName, req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    createRelationship = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createRelationship({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    // ── Validation Rules ─────────────────────────────────────────────────────
    listValidationRules = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listValidationRules(req.params.objectApiName, req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    createValidationRule = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createValidationRule(
                { ...req.body, objectApiName: req.params.objectApiName, tenantId: req.tenantId! },
                req.user?.id || 'system'
            );
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    // ── Schema Resolution ────────────────────────────────────────────────────
    resolveSchema = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const schema = await this.service.resolveSchema(req.params.objectApiName, req.tenantId!);
            // Convert Maps to plain objects for JSON serialization
            const data = {
                object: schema.object,
                fields: Object.fromEntries(schema.fields),
                relationships: schema.relationships,
                validationRules: schema.validationRules,
            };
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    // ── Validation ───────────────────────────────────────────────────────────
    validateRecord = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const errors = await this.service.validateRecord(
                req.params.objectApiName, req.tenantId!, req.body.record, req.body.previousRecord
            );
            res.json({ success: true, data: { valid: errors.length === 0, errors } });
        } catch (err) { next(err); }
    };
}
