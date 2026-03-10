// ─── Shared Enums & Types ─────────────────────────────────────────────────────

// ── Opportunity Stages ──
export const OPPORTUNITY_STAGES = [
    'Prospecting',
    'Qualification',
    'NeedsAnalysis',
    'Proposal',
    'Negotiation',
    'ClosedWon',
    'ClosedLost',
] as const;
export type OpportunityStage = (typeof OPPORTUNITY_STAGES)[number];

// ── Forecast Categories ──
export const FORECAST_CATEGORIES = ['Commit', 'BestCase', 'Pipeline', 'Omitted'] as const;
export type ForecastCategory = (typeof FORECAST_CATEGORIES)[number];

// ── Risk Levels ──
export const RISK_LEVELS = ['Low', 'Medium', 'High', 'Critical'] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

// ── User Roles ──
export const USER_ROLES = ['Admin', 'Manager', 'Rep', 'Viewer'] as const;
export type UserRole = (typeof USER_ROLES)[number];

// ── Account Types ──
export const ACCOUNT_TYPES = ['Prospect', 'Customer', 'Partner', 'Vendor'] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

// ── Lead Sources ──
export const LEAD_SOURCES = ['Web', 'Referral', 'Event', 'Cold', 'Inbound', 'Partner'] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

// ── Lead Statuses ──
export const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Unqualified', 'Converted'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

// ── Activity Types ──
export const ACTIVITY_TYPES = ['Call', 'Email', 'Meeting', 'Task', 'Note', 'Demo', 'Proposal'] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

// ── Activity Statuses ──
export const ACTIVITY_STATUSES = ['Planned', 'InProgress', 'Completed', 'Cancelled'] as const;
export type ActivityStatus = (typeof ACTIVITY_STATUSES)[number];

// ── Order Statuses ──
export const ORDER_STATUSES = ['Draft', 'Submitted', 'Approved', 'Fulfilled', 'Cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

// ── Revenue Types ──
export const REVENUE_TYPES = ['Recurring', 'OneTime'] as const;
export type RevenueType = (typeof REVENUE_TYPES)[number];

// ── Subscription Tiers ──
export const SUBSCRIPTION_TIERS = ['Free', 'Pro', 'Enterprise'] as const;
export type SubscriptionTier = (typeof SUBSCRIPTION_TIERS)[number];

// ── Audit Actions ──
export const AUDIT_ACTIONS = ['Create', 'Update', 'Delete', 'StageChange'] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

// ── Base Entity ──
export interface BaseEntity {
    id: string;
    tenantId: string;
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    isDeleted: boolean;
}

// ── Sort Direction ──
export type SortDirection = 'asc' | 'desc';

// ── Stage Config ──
export interface StageConfig {
    stage: OpportunityStage;
    rank: number;
    defaultProbability: number;
    forecastCategory: ForecastCategory;
}
