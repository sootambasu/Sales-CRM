// ─── SALES IQ 360 — Seed Data: Master Data ───────────────────────────────────
// Tenants, Users, Roles, Territories, Stages, Industries, Regions
// ──────────────────────────────────────────────────────────────────────────────

export const TENANTS = [
    { id: 'tenant-001', name: 'Acme Global Corp', subscriptionTier: 'Enterprise', maxUsers: 50, domain: 'acmeglobal.com' },
    { id: 'tenant-002', name: 'Pinnacle Systems', subscriptionTier: 'Professional', maxUsers: 20, domain: 'pinnaclesys.com' },
];

export const USERS = [
    // Tenant 1 — Acme Global Corp
    { id: 'usr-001', tenantId: 'tenant-001', displayName: 'Sarah Chen', email: 'sarah.chen@acmeglobal.com', role: 'Admin', managerId: null, title: 'VP Sales' },
    { id: 'usr-002', tenantId: 'tenant-001', displayName: 'Marcus Williams', email: 'marcus.w@acmeglobal.com', role: 'Manager', managerId: 'usr-001', title: 'Regional Sales Director - East' },
    { id: 'usr-003', tenantId: 'tenant-001', displayName: 'Priya Sharma', email: 'priya.s@acmeglobal.com', role: 'Manager', managerId: 'usr-001', title: 'Regional Sales Director - West' },
    { id: 'usr-004', tenantId: 'tenant-001', displayName: 'James Rodriguez', email: 'james.r@acmeglobal.com', role: 'Rep', managerId: 'usr-002', title: 'Senior AE' },
    { id: 'usr-005', tenantId: 'tenant-001', displayName: 'Emily Watson', email: 'emily.w@acmeglobal.com', role: 'Rep', managerId: 'usr-002', title: 'Account Executive' },
    { id: 'usr-006', tenantId: 'tenant-001', displayName: 'David Kim', email: 'david.k@acmeglobal.com', role: 'Rep', managerId: 'usr-003', title: 'Senior AE' },
    { id: 'usr-007', tenantId: 'tenant-001', displayName: 'Lisa Park', email: 'lisa.p@acmeglobal.com', role: 'Rep', managerId: 'usr-003', title: 'Account Executive' },
    { id: 'usr-008', tenantId: 'tenant-001', displayName: 'Robert Taylor', email: 'robert.t@acmeglobal.com', role: 'Viewer', managerId: 'usr-001', title: 'Sales Operations Analyst' },
    // Tenant 2 — Pinnacle Systems
    { id: 'usr-009', tenantId: 'tenant-002', displayName: 'Michael Brown', email: 'michael.b@pinnaclesys.com', role: 'Admin', managerId: null, title: 'Sales VP' },
    { id: 'usr-010', tenantId: 'tenant-002', displayName: 'Angela Davis', email: 'angela.d@pinnaclesys.com', role: 'Manager', managerId: 'usr-009', title: 'Sales Manager' },
    { id: 'usr-011', tenantId: 'tenant-002', displayName: 'Chris Johnson', email: 'chris.j@pinnaclesys.com', role: 'Rep', managerId: 'usr-010', title: 'AE' },
    { id: 'usr-012', tenantId: 'tenant-002', displayName: 'Nina Patel', email: 'nina.p@pinnaclesys.com', role: 'Rep', managerId: 'usr-010', title: 'AE' },
];

export const TERRITORIES = [
    { id: 'terr-001', tenantId: 'tenant-001', name: 'North America', code: 'NA', parentTerritoryId: null, managerId: 'usr-001', region: 'NA', country: 'US', isActive: true },
    { id: 'terr-002', tenantId: 'tenant-001', name: 'East Coast', code: 'NA-EAST', parentTerritoryId: 'terr-001', managerId: 'usr-002', region: 'NA', country: 'US', isActive: true },
    { id: 'terr-003', tenantId: 'tenant-001', name: 'West Coast', code: 'NA-WEST', parentTerritoryId: 'terr-001', managerId: 'usr-003', region: 'NA', country: 'US', isActive: true },
    { id: 'terr-004', tenantId: 'tenant-001', name: 'Northeast', code: 'NA-NE', parentTerritoryId: 'terr-002', managerId: 'usr-004', region: 'NA', country: 'US', isActive: true },
    { id: 'terr-005', tenantId: 'tenant-001', name: 'Southeast', code: 'NA-SE', parentTerritoryId: 'terr-002', managerId: 'usr-005', region: 'NA', country: 'US', isActive: true },
];

export const STAGES = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'] as const;
export const INDUSTRIES = ['Technology', 'Healthcare', 'Financial Services', 'Manufacturing', 'Retail', 'Energy', 'Education', 'Telecom', 'Government', 'Media'] as const;
export const REGIONS = ['Northeast US', 'Southeast US', 'Midwest US', 'West Coast US', 'Canada', 'LATAM'] as const;
export const LEAD_STATUSES = ['New', 'Qualified', 'Disqualified', 'Converted'] as const;
export const ACTIVITY_TYPES = ['Call', 'Email', 'Meeting', 'Demo', 'Follow-up', 'Proposal Review', 'Site Visit'] as const;
export const FORECAST_CATEGORIES = ['Pipeline', 'BestCase', 'Commit', 'Closed', 'Omitted'] as const;
export const OPP_TYPES = ['New Business', 'Upsell', 'Renewal', 'Cross-sell'] as const;
export const TECHNOLOGIES = ['Cloud ERP', 'AI/ML Platform', 'Cybersecurity Suite', 'Data Analytics', 'IoT Platform', 'SaaS CRM', 'DevOps Tools', 'Collaboration SW'] as const;
