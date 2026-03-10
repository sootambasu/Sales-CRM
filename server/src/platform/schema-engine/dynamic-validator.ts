// ─── Dynamic Validator ────────────────────────────────────────────────────────
// Evaluates validation rules against record data at runtime.
// Used by services before persisting data to enforce custom validations.
// ──────────────────────────────────────────────────────────────────────────────

import { ConditionGroup, ConditionNode, ConditionOperator, ValidationRule } from './models/schema.models';

export interface ValidationError {
    ruleName: string;
    message: string;
    field: string | null;
}

export class DynamicValidator {
    validate(
        record: Record<string, unknown>,
        rules: ValidationRule[],
        previousRecord?: Record<string, unknown> | null
    ): ValidationError[] {
        const errors: ValidationError[] = [];

        for (const rule of rules) {
            if (!rule.isActive) continue;

            // errorCondition = when TRUE, the record is INVALID
            const isInvalid = this.evaluateGroup(rule.errorCondition, record, previousRecord);
            if (isInvalid) {
                errors.push({
                    ruleName: rule.name,
                    message: rule.errorMessage,
                    field: rule.errorField,
                });
            }
        }

        return errors;
    }

    evaluateGroup(
        group: ConditionGroup,
        record: Record<string, unknown>,
        previousRecord?: Record<string, unknown> | null
    ): boolean {
        const results = group.conditions.map(node => {
            if ('logic' in node) {
                return this.evaluateGroup(node as ConditionGroup, record, previousRecord);
            }
            return this.evaluateNode(node as ConditionNode, record, previousRecord);
        });

        return group.logic === 'AND'
            ? results.every(Boolean)
            : results.some(Boolean);
    }

    evaluateNode(
        node: ConditionNode,
        record: Record<string, unknown>,
        previousRecord?: Record<string, unknown> | null
    ): boolean {
        const fieldValue = record[node.field];
        const compareValue = node.valueType === 'field'
            ? record[node.value as string]
            : node.value;

        switch (node.operator) {
            case 'eq': return fieldValue === compareValue;
            case 'neq': return fieldValue !== compareValue;
            case 'gt': return (fieldValue as number) > (compareValue as number);
            case 'gte': return (fieldValue as number) >= (compareValue as number);
            case 'lt': return (fieldValue as number) < (compareValue as number);
            case 'lte': return (fieldValue as number) <= (compareValue as number);
            case 'contains': return typeof fieldValue === 'string' && fieldValue.includes(compareValue as string);
            case 'notContains': return typeof fieldValue === 'string' && !fieldValue.includes(compareValue as string);
            case 'startsWith': return typeof fieldValue === 'string' && fieldValue.startsWith(compareValue as string);
            case 'in': return Array.isArray(compareValue) && compareValue.includes(fieldValue);
            case 'notIn': return Array.isArray(compareValue) && !compareValue.includes(fieldValue);
            case 'isNull': return fieldValue == null || fieldValue === '';
            case 'isNotNull': return fieldValue != null && fieldValue !== '';
            case 'changed':
                return previousRecord != null && previousRecord[node.field] !== fieldValue;
            case 'changedTo':
                return previousRecord != null
                    && previousRecord[node.field] !== compareValue
                    && fieldValue === compareValue;
            case 'changedFrom':
                return previousRecord != null
                    && previousRecord[node.field] === compareValue
                    && fieldValue !== compareValue;
            default:
                return false;
        }
    }
}
