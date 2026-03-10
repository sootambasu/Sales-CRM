// ─── Approval Engine Models ───────────────────────────────────────────────────

import { BaseEntity } from '../../../shared/types/common';
import { ConditionGroup } from '../../schema-engine/models/schema.models';

// ── Approval Process Definition ──────────────────────────────────────────────
export interface ApprovalProcess extends BaseEntity {
    name: string;
    description: string;
    objectApiName: string;
    isActive: boolean;
    entryCondition: ConditionGroup;
    // Routing
    approvalSteps: ApprovalStep[];
    // When all steps are approved
    finalApprovalActions: ApprovalAction[];
    // When rejected at any step
    finalRejectionActions: ApprovalAction[];
    // When recalled by submitter
    recallActions: ApprovalAction[];
    // Options
    allowRecall: boolean;
    allowReassignment: boolean;
    lockRecordOnSubmit: boolean;
}

// ── Step ─────────────────────────────────────────────────────────────────────
export interface ApprovalStep {
    stepNumber: number;
    name: string;
    description: string;
    approverType: 'User' | 'Role' | 'Queue' | 'Manager' | 'Formula';
    approverId: string | null;         // user/role/queue ID
    approverFormula: string | null;    // expression for dynamic approver
    unanimousRequired: boolean;        // all approvers must approve
    rejectBehavior: 'RejectAll' | 'ReturnToPrevious';
    stepCondition: ConditionGroup | null;  // skip this step if condition fails
    approvalActions: ApprovalAction[];
    rejectionActions: ApprovalAction[];
}

// ── Action ───────────────────────────────────────────────────────────────────
export type ApprovalActionType = 'FieldUpdate' | 'SendNotification' | 'SendEmail'
    | 'CreateTask' | 'CallWebhook';

export interface ApprovalAction {
    actionType: ApprovalActionType;
    config: Record<string, unknown>;
}

// ── Instance (runtime) ───────────────────────────────────────────────────────
export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected' | 'Recalled' | 'Reassigned';

export interface ApprovalInstance extends BaseEntity {
    processId: string;
    processName: string;
    objectApiName: string;
    entityId: string;
    submittedBy: string;
    submittedAt: string;
    currentStep: number;
    overallStatus: ApprovalStatus;
    comments: ApprovalComment[];
    stepResults: StepResult[];
    isLocked: boolean;
}

export interface ApprovalComment {
    userId: string;
    comment: string;
    timestamp: string;
    action: 'Submit' | 'Approve' | 'Reject' | 'Recall' | 'Reassign' | 'Comment';
}

export interface StepResult {
    stepNumber: number;
    approverId: string;
    status: ApprovalStatus;
    comment: string;
    timestamp: string;
    delegatedFrom: string | null;
}
