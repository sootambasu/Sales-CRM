// ─── SALES IQ 360 — Demo Data Auto-Seeder ────────────────────────────────────
// Pre-populates the in-memory SharePoint client with realistic enterprise CRM
// data at server startup. This runs automatically in dev mode.
// ──────────────────────────────────────────────────────────────────────────────

import { ISharePointClient } from '../infrastructure/sharepoint/sharepoint.client';
import { toSharePointItem } from '../infrastructure/sharepoint/sharepoint.mapper';
import { SP_LISTS } from '../config/sharepoint.config';
import logger from '../shared/utils/logger';

const T = 'dev-tenant-001';
const now = () => new Date().toISOString();
const dAgo = (d: number) => new Date(Date.now() - d * 864e5).toISOString();
const dFwd = (d: number) => new Date(Date.now() + d * 864e5).toISOString();

async function ins(client: ISharePointClient, list: string, items: Record<string, unknown>[]) {
    for (const item of items) {
        await client.createListItem(list, toSharePointItem(item));
    }
}

export async function seedDemoData(client: ISharePointClient): Promise<void> {
    logger.info('📦 Seeding demo data...');

    // ─── TENANTS ─────────────────────────────────────────────────────────────
    const tenants = [
        { id: 'tenant-001', tenantId: 'tenant-001', name: 'Acme Global Corp', subscriptionTier: 'Enterprise', maxUsers: 50, isDeleted: false, createdAt: dAgo(365), updatedAt: now() },
        { id: 'tenant-002', tenantId: 'tenant-002', name: 'Pinnacle Systems', subscriptionTier: 'Professional', maxUsers: 20, isDeleted: false, createdAt: dAgo(180), updatedAt: now() },
    ];
    await ins(client, SP_LISTS.Tenants, tenants);

    // ─── USERS ───────────────────────────────────────────────────────────────
    const users = [
        { id: 'usr-001', tenantId: T, email: 'sarah.chen@acmeglobal.com', displayName: 'Sarah Chen', role: 'Admin', managerId: '', title: 'VP Sales', isDeleted: false, createdAt: dAgo(300), updatedAt: now() },
        { id: 'usr-002', tenantId: T, email: 'marcus.w@acmeglobal.com', displayName: 'Marcus Williams', role: 'Manager', managerId: 'usr-001', title: 'Sales Dir - East', isDeleted: false, createdAt: dAgo(280), updatedAt: now() },
        { id: 'usr-003', tenantId: T, email: 'priya.s@acmeglobal.com', displayName: 'Priya Sharma', role: 'Manager', managerId: 'usr-001', title: 'Sales Dir - West', isDeleted: false, createdAt: dAgo(280), updatedAt: now() },
        { id: 'usr-004', tenantId: T, email: 'james.r@acmeglobal.com', displayName: 'James Rodriguez', role: 'Rep', managerId: 'usr-002', title: 'Senior AE', isDeleted: false, createdAt: dAgo(250), updatedAt: now() },
        { id: 'usr-005', tenantId: T, email: 'emily.w@acmeglobal.com', displayName: 'Emily Watson', role: 'Rep', managerId: 'usr-002', title: 'Account Executive', isDeleted: false, createdAt: dAgo(240), updatedAt: now() },
        { id: 'usr-006', tenantId: T, email: 'david.k@acmeglobal.com', displayName: 'David Kim', role: 'Rep', managerId: 'usr-003', title: 'Senior AE', isDeleted: false, createdAt: dAgo(230), updatedAt: now() },
        { id: 'usr-007', tenantId: T, email: 'lisa.p@acmeglobal.com', displayName: 'Lisa Park', role: 'Rep', managerId: 'usr-003', title: 'Account Executive', isDeleted: false, createdAt: dAgo(220), updatedAt: now() },
        { id: 'usr-008', tenantId: T, email: 'robert.t@acmeglobal.com', displayName: 'Robert Taylor', role: 'Viewer', managerId: 'usr-001', title: 'Sales Ops Analyst', isDeleted: false, createdAt: dAgo(200), updatedAt: now() },
    ];
    await ins(client, SP_LISTS.Users, users);

    // ─── ACCOUNTS (30) ──────────────────────────────────────────────────────
    const accts = [
        { n: 'TechVision Inc', ind: 'Technology', type: 'Enterprise', reg: 'Northeast US', o: 'usr-004', rev: 50e6 },
        { n: 'MedCore Health', ind: 'Healthcare', type: 'Enterprise', reg: 'Southeast US', o: 'usr-005', rev: 120e6 },
        { n: 'Global Finance Partners', ind: 'Financial Services', type: 'Enterprise', reg: 'Northeast US', o: 'usr-004', rev: 85e6 },
        { n: 'Pacific Manufacturing', ind: 'Manufacturing', type: 'Enterprise', reg: 'West Coast US', o: 'usr-006', rev: 200e6 },
        { n: 'RetailEdge Solutions', ind: 'Retail', type: 'Mid-Market', reg: 'Midwest US', o: 'usr-005', rev: 30e6 },
        { n: 'SunPower Energy', ind: 'Energy', type: 'Enterprise', reg: 'West Coast US', o: 'usr-007', rev: 95e6 },
        { n: 'EduFirst Academy', ind: 'Education', type: 'Mid-Market', reg: 'Southeast US', o: 'usr-005', rev: 15e6 },
        { n: 'NetComm Telecom', ind: 'Telecom', type: 'Enterprise', reg: 'Northeast US', o: 'usr-004', rev: 180e6 },
        { n: 'Capitol Services', ind: 'Government', type: 'Enterprise', reg: 'Northeast US', o: 'usr-004', rev: 0 },
        { n: 'BrightMedia Digital', ind: 'Media', type: 'Mid-Market', reg: 'West Coast US', o: 'usr-006', rev: 22e6 },
        { n: 'Apex Cloud Solutions', ind: 'Technology', type: 'Startup', reg: 'West Coast US', o: 'usr-006', rev: 8e6 },
        { n: 'Heartland Medical', ind: 'Healthcare', type: 'Mid-Market', reg: 'Midwest US', o: 'usr-005', rev: 45e6 },
        { n: 'Sterling Bank & Trust', ind: 'Financial Services', type: 'Enterprise', reg: 'Northeast US', o: 'usr-004', rev: 300e6 },
        { n: 'AutoWorks Industries', ind: 'Manufacturing', type: 'Mid-Market', reg: 'Midwest US', o: 'usr-005', rev: 60e6 },
        { n: 'FreshMart Grocers', ind: 'Retail', type: 'Mid-Market', reg: 'Southeast US', o: 'usr-005', rev: 75e6 },
        { n: 'WindStream Energy', ind: 'Energy', type: 'Enterprise', reg: 'Midwest US', o: 'usr-007', rev: 150e6 },
        { n: 'Quantum Research Labs', ind: 'Technology', type: 'Startup', reg: 'West Coast US', o: 'usr-006', rev: 5e6 },
        { n: 'NovaCare Clinics', ind: 'Healthcare', type: 'Enterprise', reg: 'West Coast US', o: 'usr-007', rev: 90e6 },
        { n: 'DataStream Analytics', ind: 'Technology', type: 'Mid-Market', reg: 'Northeast US', o: 'usr-004', rev: 35e6 },
        { n: 'Continental Logistics', ind: 'Manufacturing', type: 'Enterprise', reg: 'Southeast US', o: 'usr-005', rev: 110e6 },
        { n: 'BlueWave Technologies', ind: 'Technology', type: 'Enterprise', reg: 'West Coast US', o: 'usr-006', rev: 70e6 },
        { n: 'MediPharma Corp', ind: 'Healthcare', type: 'Enterprise', reg: 'Northeast US', o: 'usr-004', rev: 250e6 },
        { n: 'TrustBridge Insurance', ind: 'Financial Services', type: 'Mid-Market', reg: 'Midwest US', o: 'usr-005', rev: 40e6 },
        { n: 'Pinnacle Retail Group', ind: 'Retail', type: 'Enterprise', reg: 'West Coast US', o: 'usr-006', rev: 95e6 },
        { n: 'GreenField AgriTech', ind: 'Manufacturing', type: 'Mid-Market', reg: 'Midwest US', o: 'usr-007', rev: 28e6 },
        { n: 'NextGen Telecom', ind: 'Telecom', type: 'Enterprise', reg: 'Southeast US', o: 'usr-005', rev: 160e6 },
        { n: 'Velocity Media', ind: 'Media', type: 'Enterprise', reg: 'Northeast US', o: 'usr-004', rev: 55e6 },
        { n: 'SkyBridge Aerospace', ind: 'Manufacturing', type: 'Enterprise', reg: 'West Coast US', o: 'usr-006', rev: 400e6 },
        { n: 'CoreLogic Software', ind: 'Technology', type: 'Mid-Market', reg: 'Northeast US', o: 'usr-004', rev: 18e6 },
        { n: 'Atlas Financial', ind: 'Financial Services', type: 'Enterprise', reg: 'West Coast US', o: 'usr-006', rev: 190e6 },
    ];
    const accounts = accts.map((a, i) => ({
        id: `acc-${String(i + 1).padStart(3, '0')}`, tenantId: T, name: a.n,
        industry: a.ind, type: a.type, region: a.reg, ownerId: a.o,
        annualRevenue: a.rev, employeeCount: Math.floor(a.rev / 100000) || 50,
        website: `https://${a.n.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        phone: `+1-555-${String(100 + i).padStart(3, '0')}-${String(1000 + i * 37).slice(0, 4)}`,
        createdBy: a.o, createdAt: dAgo(120 + i * 3), updatedAt: dAgo(i), isDeleted: false,
    }));
    await ins(client, SP_LISTS.Accounts, accounts);

    // ─── CONTACTS (60) ──────────────────────────────────────────────────────
    const fnames = ['John', 'Jane', 'Alex', 'Maria', 'Tom', 'Sara', 'Wei', 'Carlos', 'Rina', 'Derek', 'Fatima', 'Liam', 'Aisha', 'Raj', 'Olivia'];
    const lnames = ['Smith', 'Johnson', 'Brown', 'Garcia', 'Lee', 'Davis', 'Martinez', 'Walker', 'Allen', 'King', 'Wright', 'Lopez', 'Hill', 'Scott', 'Young'];
    const ctitles = ['CEO', 'CTO', 'VP Engineering', 'IT Director', 'Procurement Mgr', 'CFO', 'Ops Director', 'Head of Digital'];
    const contacts: Record<string, unknown>[] = [];
    for (let i = 0; i < 60; i++) {
        const a = accounts[i % accounts.length];
        contacts.push({
            id: `con-${String(i + 1).padStart(3, '0')}`, tenantId: T,
            firstName: fnames[i % fnames.length], lastName: lnames[i % lnames.length],
            email: `${fnames[i % fnames.length].toLowerCase()}.${lnames[i % lnames.length].toLowerCase()}${i}@example.com`,
            phone: `+1-555-${String(200 + i).padStart(3, '0')}-0000`, title: ctitles[i % ctitles.length],
            accountId: a.id, isPrimary: i % 2 === 0,
            createdBy: 'usr-004', createdAt: dAgo(100 + i), updatedAt: dAgo(i % 10), isDeleted: false,
        });
    }
    await ins(client, SP_LISTS.Contacts, contacts);

    // ─── LEADS (40) ─────────────────────────────────────────────────────────
    const leadCompanies = ['InnoTech Corp', 'DataBridge LLC', 'CloudFirst Inc', 'SmartGrid Solutions', 'BioGenesis Labs',
        'CyberShield Security', 'FinEdge Capital', 'LogiChain Supply', 'EduSpark Digital', 'MetroHealth Systems',
        'NanoTech Research', 'OmniChannel Retail', 'PrimeWave Telecom', 'QubitAI Labs', 'RedCedar Mfg',
        'SilverPeak Ventures', 'TerraFlow Energy', 'UltraVision Media', 'VortexCloud Services', 'ZenithPharma',
        'AlphaMatrix Inc', 'BetaWorks Studio', 'CrestView Partners', 'DeltaForce Security', 'EchoStream Data',
        'FusionGrid Tech', 'GlobeSpan Logistics', 'HyperNova AI', 'IronClad Systems', 'JadeStone Analytics',
        'KineticWave Labs', 'LunarTech Solutions', 'MavenSoft Corp', 'NexusPoint Digital', 'OptiCore Systems',
        'PulseTech Inc', 'QuantumEdge AI', 'RapidScale Cloud', 'SynergyFirst Corp', 'TechPulse Innovation'];
    const sources = ['Website', 'Referral', 'Trade Show', 'Cold Call', 'LinkedIn', 'Webinar', 'Partner'];
    const leadStatuses = ['New', 'New', 'New', 'Qualified', 'Qualified', 'Qualified', 'Qualified', 'Disqualified', 'Disqualified', 'Converted'];
    const owners = ['usr-004', 'usr-005', 'usr-006', 'usr-007'];
    const leads: Record<string, unknown>[] = [];
    for (let i = 0; i < 40; i++) {
        leads.push({
            id: `lead-${String(i + 1).padStart(3, '0')}`, tenantId: T,
            firstName: fnames[i % fnames.length], lastName: lnames[i % lnames.length],
            email: `lead${i + 1}@${leadCompanies[i].toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
            company: leadCompanies[i], source: sources[i % sources.length],
            status: leadStatuses[i % leadStatuses.length], ownerId: owners[i % owners.length],
            estimatedValue: [10000, 25000, 50000, 75000, 100000, 150000][i % 6],
            createdBy: owners[i % owners.length], createdAt: dAgo(5 + i * 2), updatedAt: dAgo(i % 5), isDeleted: false,
        });
    }
    await ins(client, SP_LISTS.Leads, leads);

    // ─── OPPORTUNITIES (55) — core CRM showcase ────────────────────────────
    const oppDefs: { name: string; stage: string; amount: number; prob: number; closeOff: number; fc: string; risk: number; stale: number }[] = [
        // Active pipeline — Prospecting stage (8)
        { name: 'Cloud Migration Project', stage: 'Prospecting', amount: 120000, prob: 10, closeOff: 60, fc: 'Pipeline', risk: 20, stale: 5 },
        { name: 'ERP Modernization', stage: 'Prospecting', amount: 250000, prob: 15, closeOff: 75, fc: 'Pipeline', risk: 15, stale: 3 },
        { name: 'Security Audit & Overhaul', stage: 'Prospecting', amount: 80000, prob: 10, closeOff: 90, fc: 'Pipeline', risk: 25, stale: 2 },
        { name: 'Data Lake Implementation', stage: 'Prospecting', amount: 350000, prob: 12, closeOff: 80, fc: 'Pipeline', risk: 18, stale: 7 },
        { name: 'AI Chatbot Deployment', stage: 'Prospecting', amount: 60000, prob: 8, closeOff: 45, fc: 'Pipeline', risk: 30, stale: 1 },
        { name: 'Digital Transformation Suite', stage: 'Prospecting', amount: 500000, prob: 10, closeOff: 120, fc: 'Pipeline', risk: 10, stale: 4 },
        { name: 'Mobile App Development', stage: 'Prospecting', amount: 95000, prob: 15, closeOff: 50, fc: 'Pipeline', risk: 22, stale: 6 },
        { name: 'Infrastructure Upgrade', stage: 'Prospecting', amount: 180000, prob: 12, closeOff: 65, fc: 'Pipeline', risk: 15, stale: 2 },
        // Qualification (10) — 3 stagnant
        { name: 'IoT Sensor Network', stage: 'Qualification', amount: 280000, prob: 30, closeOff: 45, fc: 'Pipeline', risk: 35, stale: 3 },
        { name: 'CRM Platform License', stage: 'Qualification', amount: 150000, prob: 35, closeOff: 30, fc: 'Pipeline', risk: 25, stale: 2 },
        { name: 'Analytics Dashboard', stage: 'Qualification', amount: 200000, prob: 25, closeOff: 50, fc: 'Pipeline', risk: 40, stale: 55 },  // STAGNANT
        { name: 'Compliance Automation', stage: 'Qualification', amount: 320000, prob: 30, closeOff: 60, fc: 'Pipeline', risk: 70, stale: 50 }, // STAGNANT
        { name: 'DevOps Pipeline Setup', stage: 'Qualification', amount: 110000, prob: 40, closeOff: 25, fc: 'BestCase', risk: 28, stale: 1 },
        { name: 'Customer Portal', stage: 'Qualification', amount: 175000, prob: 35, closeOff: 35, fc: 'Pipeline', risk: 32, stale: 4 },
        { name: 'Supply Chain Optimization', stage: 'Qualification', amount: 420000, prob: 28, closeOff: 55, fc: 'Pipeline', risk: 65, stale: 48 }, // STAGNANT
        { name: 'HR Management System', stage: 'Qualification', amount: 95000, prob: 38, closeOff: 20, fc: 'BestCase', risk: 20, stale: 2 },
        { name: 'Predictive Maintenance', stage: 'Qualification', amount: 260000, prob: 32, closeOff: 40, fc: 'Pipeline', risk: 38, stale: 5 },
        { name: 'Edge Computing Rollout', stage: 'Qualification', amount: 550000, prob: 25, closeOff: 70, fc: 'Pipeline', risk: 45, stale: 8 },
        // Proposal (10) — 2 high-risk
        { name: 'API Gateway Licensing', stage: 'Proposal', amount: 135000, prob: 55, closeOff: 20, fc: 'BestCase', risk: 30, stale: 1 },
        { name: 'Disaster Recovery Plan', stage: 'Proposal', amount: 480000, prob: 50, closeOff: 35, fc: 'BestCase', risk: 85, stale: 3 },  // HIGH RISK
        { name: 'Salesforce Migration', stage: 'Proposal', amount: 750000, prob: 45, closeOff: 40, fc: 'BestCase', risk: 88, stale: 2 },     // HIGH RISK
        { name: 'Data Governance Suite', stage: 'Proposal', amount: 220000, prob: 60, closeOff: 15, fc: 'BestCase', risk: 25, stale: 1 },
        { name: 'Network Modernization', stage: 'Proposal', amount: 340000, prob: 55, closeOff: 25, fc: 'BestCase', risk: 32, stale: 2 },
        { name: 'Endpoint Protection', stage: 'Proposal', amount: 160000, prob: 65, closeOff: 18, fc: 'Commit', risk: 18, stale: 1 },
        { name: 'Cloud Cost Optimization', stage: 'Proposal', amount: 90000, prob: 60, closeOff: 12, fc: 'BestCase', risk: 20, stale: 1 },
        { name: 'Process Automation', stage: 'Proposal', amount: 270000, prob: 50, closeOff: 30, fc: 'BestCase', risk: 35, stale: 4 },
        { name: 'Warehouse Management', stage: 'Proposal', amount: 185000, prob: 58, closeOff: 22, fc: 'BestCase', risk: 28, stale: 2 },
        { name: 'Fleet Tracking System', stage: 'Proposal', amount: 120000, prob: 62, closeOff: 14, fc: 'BestCase', risk: 15, stale: 1 },
        // Negotiation (9) — 2 overdue close, 3 slipped
        { name: 'Patient Portal Upgrade', stage: 'Negotiation', amount: 310000, prob: 75, closeOff: -5, fc: 'Commit', risk: 40, stale: 1 },    // OVERDUE
        { name: 'Financial Risk Platform', stage: 'Negotiation', amount: 680000, prob: 70, closeOff: -10, fc: 'Commit', risk: 55, stale: 2 },   // OVERDUE
        { name: 'Content Management', stage: 'Negotiation', amount: 145000, prob: 80, closeOff: -8, fc: 'Commit', risk: 42, stale: 3 },          // SLIPPED
        { name: 'Video Conferencing', stage: 'Negotiation', amount: 95000, prob: 85, closeOff: -3, fc: 'Commit', risk: 30, stale: 1 },           // SLIPPED
        { name: 'Blockchain Pilot', stage: 'Negotiation', amount: 420000, prob: 72, closeOff: -12, fc: 'Commit', risk: 60, stale: 4 },            // SLIPPED
        { name: 'AR Training Platform', stage: 'Negotiation', amount: 230000, prob: 78, closeOff: 10, fc: 'Commit', risk: 25, stale: 1 },
        { name: 'Robotics Integration', stage: 'Negotiation', amount: 850000, prob: 70, closeOff: 15, fc: 'Commit', risk: 35, stale: 2 },
        { name: 'Digital Twin POC', stage: 'Negotiation', amount: 190000, prob: 82, closeOff: 8, fc: 'Commit', risk: 18, stale: 1 },
        { name: 'Green IT Initiative', stage: 'Negotiation', amount: 160000, prob: 75, closeOff: 20, fc: 'Commit', risk: 22, stale: 1 },
        // Closed Won (12) — revenue generators
        { name: 'Zero Trust Security', stage: 'ClosedWon', amount: 520000, prob: 100, closeOff: -15, fc: 'Closed', risk: 0, stale: 0 },
        { name: 'Multi-Cloud Strategy', stage: 'ClosedWon', amount: 380000, prob: 100, closeOff: -20, fc: 'Closed', risk: 0, stale: 0 },
        { name: 'Real-Time Analytics', stage: 'ClosedWon', amount: 210000, prob: 100, closeOff: -8, fc: 'Closed', risk: 0, stale: 0 },
        { name: 'Customer 360 View', stage: 'ClosedWon', amount: 750000, prob: 100, closeOff: -25, fc: 'Closed', risk: 0, stale: 0 },
        { name: 'Unified Commerce', stage: 'ClosedWon', amount: 440000, prob: 100, closeOff: -12, fc: 'Closed', risk: 0, stale: 0 },
        { name: 'Smart Building IoT', stage: 'ClosedWon', amount: 290000, prob: 100, closeOff: -18, fc: 'Closed', risk: 0, stale: 0 },
        { name: 'Autonomous Testing', stage: 'ClosedWon', amount: 165000, prob: 100, closeOff: -30, fc: 'Closed', risk: 0, stale: 0 },
        { name: 'Next-Gen Firewall', stage: 'ClosedWon', amount: 340000, prob: 100, closeOff: -22, fc: 'Closed', risk: 0, stale: 0 },
        { name: 'Database Migration', stage: 'ClosedWon', amount: 125000, prob: 100, closeOff: -10, fc: 'Closed', risk: 0, stale: 0 },
        { name: 'Legacy Modernization', stage: 'ClosedWon', amount: 680000, prob: 100, closeOff: -35, fc: 'Closed', risk: 0, stale: 0 },
        { name: 'Identity Management', stage: 'ClosedWon', amount: 195000, prob: 100, closeOff: -5, fc: 'Closed', risk: 0, stale: 0 },
        { name: 'Revenue Intelligence', stage: 'ClosedWon', amount: 420000, prob: 100, closeOff: -14, fc: 'Closed', risk: 0, stale: 0 },
        // Closed Lost (6)
        { name: 'Contract Lifecycle Mgmt', stage: 'ClosedLost', amount: 180000, prob: 0, closeOff: -10, fc: 'Omitted', risk: 0, stale: 0 },
        { name: 'Quality Assurance Suite', stage: 'ClosedLost', amount: 95000, prob: 0, closeOff: -15, fc: 'Omitted', risk: 0, stale: 0 },
        { name: 'Asset Tracking System', stage: 'ClosedLost', amount: 250000, prob: 0, closeOff: -8, fc: 'Omitted', risk: 0, stale: 0 },
        { name: 'Employee Experience', stage: 'ClosedLost', amount: 310000, prob: 0, closeOff: -20, fc: 'Omitted', risk: 0, stale: 0 },
        { name: 'Learning Management', stage: 'ClosedLost', amount: 140000, prob: 0, closeOff: -12, fc: 'Omitted', risk: 0, stale: 0 },
        { name: 'Sustainability Dashboard', stage: 'ClosedLost', amount: 75000, prob: 0, closeOff: -5, fc: 'Omitted', risk: 0, stale: 0 },
    ];

    const oppTypes = ['New Business', 'Upsell', 'Renewal', 'Cross-sell'];
    const techs = ['Cloud ERP', 'AI/ML', 'Cybersecurity', 'Data Analytics', 'IoT', 'SaaS', 'DevOps', 'Collaboration'];
    const opportunities = oppDefs.map((o, i) => {
        const riskLevel = o.risk >= 85 ? 'Critical' : o.risk >= 60 ? 'High' : o.risk >= 30 ? 'Medium' : 'Low';
        return {
            id: `opp-${String(i + 1).padStart(3, '0')}`, tenantId: T, name: o.name,
            accountId: accounts[i % accounts.length].id, stage: o.stage, amount: o.amount,
            probability: o.prob, weightedValue: (o.amount * o.prob) / 100,
            type: oppTypes[i % oppTypes.length], technology: techs[i % techs.length],
            expectedCloseDate: o.closeOff > 0 ? dFwd(o.closeOff) : dAgo(-o.closeOff),
            ownerId: owners[i % owners.length], forecastCategory: o.fc,
            riskScore: o.risk, riskLevel, lastActivityDate: dAgo(o.stale),
            nextStep: o.stage === 'ClosedWon' ? 'Fulfilled' : o.stage === 'ClosedLost' ? 'Lost' : 'Next follow-up',
            createdBy: owners[i % owners.length], createdAt: dAgo(60 + i * 2), updatedAt: dAgo(o.stale), isDeleted: false,
        };
    });
    await ins(client, SP_LISTS.Opportunities, opportunities);

    // ─── STAGE HISTORY ──────────────────────────────────────────────────────
    const stages = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'ClosedWon', 'ClosedLost'];
    const stageHistory: Record<string, unknown>[] = [];
    for (const opp of opportunities) {
        const stageIdx = stages.indexOf(opp.stage);
        for (let s = 0; s < stageIdx; s++) {
            stageHistory.push({
                id: `sh-${stageHistory.length + 1}`, tenantId: T,
                opportunityId: opp.id, fromStage: stages[s], toStage: stages[s + 1],
                changedBy: opp.ownerId, changedAt: dAgo(60 - s * 10),
                amount: opp.amount, probability: [10, 30, 55, 75, 100, 0][s + 1],
                createdBy: opp.ownerId, createdAt: dAgo(60 - s * 10), updatedAt: dAgo(60 - s * 10), isDeleted: false,
            });
        }
    }
    await ins(client, SP_LISTS.StageHistory, stageHistory);

    // ─── ACTIVITIES (3-5 per opp = ~200) ────────────────────────────────────
    const actTypes = ['Call', 'Email', 'Meeting', 'Demo', 'Follow-up', 'Proposal Review', 'Site Visit'];
    const activities: Record<string, unknown>[] = [];
    for (const opp of opportunities) {
        const count = opp.stage.startsWith('Closed') ? 4 : Math.floor(3 + Math.random() * 3);
        for (let j = 0; j < count; j++) {
            const dOff = j * 8 + Math.floor(Math.random() * 5);
            const done = j < count - 1 || opp.stage.startsWith('Closed');
            activities.push({
                id: `act-${String(activities.length + 1).padStart(4, '0')}`, tenantId: T,
                type: actTypes[j % actTypes.length],
                subject: `${actTypes[j % actTypes.length]} - ${opp.name}`,
                opportunityId: opp.id, ownerId: opp.ownerId,
                scheduledDate: dAgo(dOff), completedDate: done ? dAgo(dOff > 0 ? dOff - 1 : 0) : null,
                status: done ? 'Completed' : dOff > 14 ? 'Overdue' : 'Scheduled',
                notes: done ? 'Completed successfully' : dOff > 14 ? 'OVERDUE - needs attention' : 'Upcoming',
                durationMinutes: [15, 30, 60, 60, 15, 45, 120][j % 7],
                createdBy: opp.ownerId, createdAt: dAgo(dOff + 2), updatedAt: done ? dAgo(Math.max(dOff - 1, 0)) : now(), isDeleted: false,
            });
        }
    }
    await ins(client, SP_LISTS.Activities, activities);

    // ─── ORDERS + REVENUE (Won opps only) ───────────────────────────────────
    const wonOpps = opportunities.filter(o => o.stage === 'ClosedWon');
    const orders: Record<string, unknown>[] = [];
    const revenue: Record<string, unknown>[] = [];
    for (let i = 0; i < wonOpps.length; i++) {
        const opp = wonOpps[i];
        const ordId = `ord-${String(i + 1).padStart(3, '0')}`;
        orders.push({
            id: ordId, tenantId: T, orderNumber: `ORD-2026-${String(i + 1).padStart(4, '0')}`,
            opportunityId: opp.id, accountId: opp.accountId,
            totalAmount: opp.amount, status: 'Fulfilled', orderDate: dAgo(Math.abs(opp.expectedCloseDate ? 5 : 10)),
            ownerId: opp.ownerId, createdBy: opp.ownerId, createdAt: dAgo(10), updatedAt: dAgo(1), isDeleted: false,
        });
        const periods = 3 + (i % 2);
        const per = Math.floor(opp.amount / periods);
        for (let p = 0; p < periods; p++) {
            revenue.push({
                id: `rev-${String(revenue.length + 1).padStart(3, '0')}`, tenantId: T,
                opportunityId: opp.id, orderId: ordId, type: p === 0 ? 'Initial' : 'Recurring',
                amount: p === periods - 1 ? opp.amount - per * (periods - 1) : per,
                scheduleDate: dFwd(p * 90), period: `Q${(p % 4) + 1}-2026`,
                isRecognized: p === 0, createdBy: opp.ownerId, createdAt: dAgo(5), updatedAt: now(), isDeleted: false,
            });
        }
    }
    await ins(client, SP_LISTS.Orders, orders);
    await ins(client, SP_LISTS.RevenueSchedule, revenue);

    // ─── FORECAST SNAPSHOTS (8 weeks) ───────────────────────────────────────
    const snapshots: Record<string, unknown>[] = [];
    for (let w = 0; w < 8; w++) {
        const v = () => 1 + (Math.random() * 0.15 - 0.075);
        snapshots.push({
            id: `snap-${String(w + 1).padStart(3, '0')}`, tenantId: T,
            snapshotDate: dAgo((7 - w) * 7), quarter: 'Q1-2026',
            pipelineValue: Math.floor(4500000 * v() + w * 120000),
            bestCaseValue: Math.floor(2800000 * v() + w * 80000),
            commitValue: Math.floor(1800000 * v() + w * 50000),
            closedValue: Math.floor(900000 + w * 150000),
            dealCount: 45 + w * 2, newDealsAdded: 3 + (w % 4),
            createdBy: 'usr-001', createdAt: dAgo((7 - w) * 7), updatedAt: dAgo((7 - w) * 7), isDeleted: false,
        });
    }
    await ins(client, SP_LISTS.ForecastSnapshots, snapshots);

    // ─── AUDIT LOG (stage changes, field edits, reassignments) ──────────────
    const auditActions = [
        { action: 'StageChange', field: 'stage', from: 'Prospecting', to: 'Qualification' },
        { action: 'StageChange', field: 'stage', from: 'Qualification', to: 'Proposal' },
        { action: 'FieldEdit', field: 'amount', from: '50000', to: '75000' },
        { action: 'FieldEdit', field: 'probability', from: '30', to: '60' },
        { action: 'OwnerReassignment', field: 'ownerId', from: 'usr-004', to: 'usr-006' },
        { action: 'FieldEdit', field: 'expectedCloseDate', from: '2026-02-15', to: '2026-03-15' },
    ];
    const auditLogs: Record<string, unknown>[] = [];
    for (let i = 0; i < 100; i++) {
        const opp = opportunities[i % opportunities.length];
        const a = auditActions[i % auditActions.length];
        auditLogs.push({
            id: `audit-${String(i + 1).padStart(3, '0')}`, tenantId: T,
            entityType: 'Opportunity', entityId: opp.id,
            action: a.action, field: a.field, oldValue: a.from, newValue: a.to,
            changedBy: opp.ownerId, changedAt: dAgo(Math.floor(i * 0.6)),
            createdBy: opp.ownerId, createdAt: dAgo(Math.floor(i * 0.6)), updatedAt: now(), isDeleted: false,
        });
    }
    await ins(client, SP_LISTS.AuditLog, auditLogs);

    // ─── SUMMARY ────────────────────────────────────────────────────────────
    const total = tenants.length + users.length + accounts.length + contacts.length + leads.length +
        opportunities.length + stageHistory.length + activities.length + orders.length +
        revenue.length + snapshots.length + auditLogs.length;

    logger.info(`✅ Demo data seeded: ${total} records`);
    logger.info(`   Accounts: ${accounts.length} | Contacts: ${contacts.length} | Leads: ${leads.length}`);
    logger.info(`   Opportunities: ${opportunities.length} (Won:${wonOpps.length} Lost:6 Active:37)`);
    logger.info(`   Activities: ${activities.length} | Orders: ${orders.length} | Revenue: ${revenue.length}`);
    logger.info(`   Forecasts: ${snapshots.length} | Audit: ${auditLogs.length} | Stage History: ${stageHistory.length}`);
}
