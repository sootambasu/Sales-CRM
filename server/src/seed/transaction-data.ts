// ─── SALES IQ 360 — Seed Data: Transactional Records ─────────────────────────
import { INDUSTRIES, REGIONS, STAGES, LEAD_STATUSES, OPP_TYPES, TECHNOLOGIES, ACTIVITY_TYPES, FORECAST_CATEGORIES } from './master-data';

const T1 = 'tenant-001';
const now = () => new Date().toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 864e5).toISOString();
const daysFromNow = (d: number) => new Date(Date.now() + d * 864e5).toISOString();
let idCounter = 1;
const id = (prefix: string) => `${prefix}-${String(idCounter++).padStart(3, '0')}`;

// ─── ACCOUNTS (35) ───────────────────────────────────────────────────────────
export function generateAccounts() {
    idCounter = 1;
    const companies = [
        { name: 'TechVision Inc', industry: 'Technology', type: 'Enterprise', region: 'Northeast US', owner: 'usr-004', revenue: 50000000 },
        { name: 'MedCore Health Systems', industry: 'Healthcare', type: 'Enterprise', region: 'Southeast US', owner: 'usr-005', revenue: 120000000 },
        { name: 'Global Finance Partners', industry: 'Financial Services', type: 'Enterprise', region: 'Northeast US', owner: 'usr-004', revenue: 85000000 },
        { name: 'Pacific Manufacturing Co', industry: 'Manufacturing', type: 'Enterprise', region: 'West Coast US', owner: 'usr-006', revenue: 200000000 },
        { name: 'RetailEdge Solutions', industry: 'Retail', type: 'Mid-Market', region: 'Midwest US', owner: 'usr-005', revenue: 30000000 },
        { name: 'SunPower Energy Corp', industry: 'Energy', type: 'Enterprise', region: 'West Coast US', owner: 'usr-007', revenue: 95000000 },
        { name: 'EduFirst Academy', industry: 'Education', type: 'Mid-Market', region: 'Southeast US', owner: 'usr-005', revenue: 15000000 },
        { name: 'NetComm Telecom', industry: 'Telecom', type: 'Enterprise', region: 'Northeast US', owner: 'usr-004', revenue: 180000000 },
        { name: 'Capitol Services Group', industry: 'Government', type: 'Enterprise', region: 'Northeast US', owner: 'usr-004', revenue: 0 },
        { name: 'BrightMedia Digital', industry: 'Media', type: 'Mid-Market', region: 'West Coast US', owner: 'usr-006', revenue: 22000000 },
        { name: 'Apex Cloud Solutions', industry: 'Technology', type: 'Startup', region: 'West Coast US', owner: 'usr-006', revenue: 8000000 },
        { name: 'Heartland Medical Group', industry: 'Healthcare', type: 'Mid-Market', region: 'Midwest US', owner: 'usr-005', revenue: 45000000 },
        { name: 'Sterling Bank & Trust', industry: 'Financial Services', type: 'Enterprise', region: 'Northeast US', owner: 'usr-004', revenue: 300000000 },
        { name: 'AutoWorks Industries', industry: 'Manufacturing', type: 'Mid-Market', region: 'Midwest US', owner: 'usr-005', revenue: 60000000 },
        { name: 'FreshMart Grocers', industry: 'Retail', type: 'Mid-Market', region: 'Southeast US', owner: 'usr-005', revenue: 75000000 },
        { name: 'WindStream Energy', industry: 'Energy', type: 'Enterprise', region: 'Midwest US', owner: 'usr-007', revenue: 150000000 },
        { name: 'Quantum Research Labs', industry: 'Technology', type: 'Startup', region: 'West Coast US', owner: 'usr-006', revenue: 5000000 },
        { name: 'NovaCare Clinics', industry: 'Healthcare', type: 'Enterprise', region: 'West Coast US', owner: 'usr-007', revenue: 90000000 },
        { name: 'DataStream Analytics', industry: 'Technology', type: 'Mid-Market', region: 'Northeast US', owner: 'usr-004', revenue: 35000000 },
        { name: 'Continental Logistics', industry: 'Manufacturing', type: 'Enterprise', region: 'Southeast US', owner: 'usr-005', revenue: 110000000 },
        { name: 'VirtuLearn Education', industry: 'Education', type: 'Startup', region: 'West Coast US', owner: 'usr-007', revenue: 3000000 },
        { name: 'SecureNet Defense', industry: 'Government', type: 'Enterprise', region: 'Northeast US', owner: 'usr-004', revenue: 0 },
        { name: 'BlueWave Technologies', industry: 'Technology', type: 'Enterprise', region: 'West Coast US', owner: 'usr-006', revenue: 70000000 },
        { name: 'MediPharma Corp', industry: 'Healthcare', type: 'Enterprise', region: 'Northeast US', owner: 'usr-004', revenue: 250000000 },
        { name: 'TrustBridge Insurance', industry: 'Financial Services', type: 'Mid-Market', region: 'Midwest US', owner: 'usr-005', revenue: 40000000 },
        { name: 'Pinnacle Retail Group', industry: 'Retail', type: 'Enterprise', region: 'West Coast US', owner: 'usr-006', revenue: 95000000 },
        { name: 'GreenField Agri-Tech', industry: 'Manufacturing', type: 'Mid-Market', region: 'Midwest US', owner: 'usr-007', revenue: 28000000 },
        { name: 'NextGen Telecom', industry: 'Telecom', type: 'Enterprise', region: 'Southeast US', owner: 'usr-005', revenue: 160000000 },
        { name: 'Velocity Media Corp', industry: 'Media', type: 'Enterprise', region: 'Northeast US', owner: 'usr-004', revenue: 55000000 },
        { name: 'SkyBridge Aerospace', industry: 'Manufacturing', type: 'Enterprise', region: 'West Coast US', owner: 'usr-006', revenue: 400000000 },
        { name: 'CoreLogic Software', industry: 'Technology', type: 'Mid-Market', region: 'Northeast US', owner: 'usr-004', revenue: 18000000 },
        { name: 'Riverdale Health', industry: 'Healthcare', type: 'Mid-Market', region: 'Midwest US', owner: 'usr-005', revenue: 32000000 },
        { name: 'Atlas Financial Group', industry: 'Financial Services', type: 'Enterprise', region: 'West Coast US', owner: 'usr-006', revenue: 190000000 },
        { name: 'EcoFuels International', industry: 'Energy', type: 'Mid-Market', region: 'Southeast US', owner: 'usr-007', revenue: 42000000 },
        { name: 'Urban Connect Media', industry: 'Media', type: 'Startup', region: 'West Coast US', owner: 'usr-007', revenue: 6000000 },
    ];
    return companies.map(c => ({
        id: id('acc'), tenantId: T1, name: c.name, industry: c.industry, type: c.type,
        website: `https://${c.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        phone: `+1-${Math.floor(200 + Math.random() * 800)}-${Math.floor(100 + Math.random() * 900)}-${Math.floor(1000 + Math.random() * 9000)}`,
        region: c.region, ownerId: c.owner, annualRevenue: c.revenue,
        employeeCount: Math.floor(c.revenue / 100000) || 50,
        createdBy: c.owner, createdAt: daysAgo(Math.floor(60 + Math.random() * 300)),
        updatedAt: daysAgo(Math.floor(Math.random() * 30)), isDeleted: false,
    }));
}

// ─── CONTACTS (65) ───────────────────────────────────────────────────────────
export function generateContacts(accounts: { id: string }[]) {
    idCounter = 1;
    const firstNames = ['John', 'Jane', 'Alex', 'Maria', 'Tom', 'Sara', 'Wei', 'Carlos', 'Rina', 'Derek', 'Fatima', 'Liam', 'Aisha', 'Raj', 'Olivia', 'Kevin', 'Mia', 'Yuki', 'Pedro', 'Nadia'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Lee', 'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright', 'Lopez', 'Hill', 'Scott'];
    const titles = ['CEO', 'CTO', 'VP Engineering', 'IT Director', 'Procurement Manager', 'CFO', 'Operations Director', 'Head of Digital', 'Chief Data Officer', 'VP Sales'];
    const contacts: any[] = [];
    for (let i = 0; i < 65; i++) {
        const acct = accounts[i % accounts.length];
        const first = firstNames[i % firstNames.length];
        const last = lastNames[Math.floor(i / firstNames.length) % lastNames.length];
        contacts.push({
            id: id('con'), tenantId: T1, firstName: first, lastName: last,
            email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
            phone: `+1-${Math.floor(200 + Math.random() * 800)}-${Math.floor(100 + Math.random() * 900)}-${Math.floor(1000 + Math.random() * 9000)}`,
            title: titles[i % titles.length], accountId: acct.id, isPrimary: i % 2 === 0,
            createdBy: 'usr-004', createdAt: daysAgo(Math.floor(30 + Math.random() * 200)),
            updatedAt: daysAgo(Math.floor(Math.random() * 15)), isDeleted: false,
        });
    }
    return contacts;
}

// ─── LEADS (45) ──────────────────────────────────────────────────────────────
export function generateLeads() {
    idCounter = 1;
    const leads: any[] = [];
    const sources = ['Website', 'Referral', 'Trade Show', 'Cold Call', 'LinkedIn', 'Webinar', 'Partner'];
    const companies = ['InnoTech Corp', 'DataBridge LLC', 'CloudFirst Inc', 'SmartGrid Solutions', 'BioGenesis Labs',
        'CyberShield Security', 'FinEdge Capital', 'LogiChain Supply', 'EduSpark Digital', 'MetroHealth Systems',
        'NanoTech Research', 'OmniChannel Retail', 'PrimeWave Telecom', 'QubitAI Labs', 'RedCedar Manufacturing',
        'SilverPeak Ventures', 'TerraFlow Energy', 'UltraVision Media', 'VortexCloud Services', 'ZenithPharma',
        'AlphaMatrix Inc', 'BetaWorks Studio', 'CrestView Partners', 'DeltaForce Security', 'EchoStream Data',
        'FusionGrid Tech', 'GlobeSpan Logistics', 'HyperNova AI', 'IronClad Systems', 'JadeStone Analytics',
        'KineticWave Labs', 'LunarTech Solutions', 'MavenSoft Corp', 'NexusPoint Digital', 'OptiCore Systems',
        'PulseTech Inc', 'QuantumEdge AI', 'RapidScale Cloud', 'SynergyFirst Corp', 'TechPulse Innovation',
        'UnitedBridge Corp', 'VistaNet Solutions', 'WaveRunner Tech', 'XenonData Labs', 'YieldMax Analytics'];
    const statuses: string[] = [];
    for (let i = 0; i < 45; i++) {
        // Distribution: 12 New, 15 Qualified, 8 Disqualified, 10 Converted
        if (i < 12) statuses.push('New');
        else if (i < 27) statuses.push('Qualified');
        else if (i < 35) statuses.push('Disqualified');
        else statuses.push('Converted');
    }
    const firstNames = ['Adam', 'Beth', 'Chen', 'Diana', 'Erik', 'Fiona', 'Gavin', 'Hannah', 'Ivan', 'Julia'];
    const lastNames = ['Anderson', 'Baker', 'Clark', 'Douglas', 'Evans', 'Fisher', 'Grant', 'Harris', 'Irwin', 'Jensen'];
    for (let i = 0; i < 45; i++) {
        const owners = ['usr-004', 'usr-005', 'usr-006', 'usr-007'];
        leads.push({
            id: id('lead'), tenantId: T1,
            firstName: firstNames[i % firstNames.length], lastName: lastNames[i % lastNames.length],
            email: `lead${i + 1}@${companies[i].toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
            company: companies[i], source: sources[i % sources.length],
            status: statuses[i], ownerId: owners[i % owners.length],
            estimatedValue: Math.floor(10000 + Math.random() * 200000),
            createdBy: owners[i % owners.length], createdAt: daysAgo(Math.floor(5 + Math.random() * 90)),
            updatedAt: daysAgo(Math.floor(Math.random() * 10)), isDeleted: false,
        });
    }
    return leads;
}

// ─── OPPORTUNITIES (55) ─────────────────────────────────────────────────────
export function generateOpportunities(accounts: { id: string }[]) {
    idCounter = 1;
    const opps: any[] = [];
    const stageDistribution = [
        // Stage, count, probability range, close date offset
        { stage: 'Lead', count: 8, probMin: 5, probMax: 15, closeOffset: [30, 90] },
        { stage: 'Qualified', count: 10, probMin: 20, probMax: 40, closeOffset: [20, 60] },
        { stage: 'Proposal', count: 10, probMin: 40, probMax: 65, closeOffset: [10, 45] },
        { stage: 'Negotiation', count: 9, probMin: 65, probMax: 85, closeOffset: [5, 30] },
        { stage: 'Closed Won', count: 12, probMin: 100, probMax: 100, closeOffset: [-30, -1] },
        { stage: 'Closed Lost', count: 6, probMin: 0, probMax: 0, closeOffset: [-20, -1] },
    ];
    const owners = ['usr-004', 'usr-005', 'usr-006', 'usr-007'];
    const names = [
        'Cloud Migration Project', 'ERP Modernization', 'Security Overhaul', 'Data Lake Implementation',
        'AI Chatbot Deployment', 'Digital Transformation', 'Infrastructure Upgrade', 'IoT Sensor Network',
        'CRM Platform License', 'Analytics Dashboard Suite', 'Compliance Automation', 'DevOps Pipeline',
        'Customer Portal', 'Supply Chain Optimization', 'HR Management System', 'Predictive Maintenance',
        'Edge Computing Rollout', 'API Gateway Licensing', 'Disaster Recovery Plan', 'Mobile App Development',
        'Salesforce Migration', 'Data Governance Suite', 'Network Modernization', 'Endpoint Protection',
        'Cloud Cost Optimization', 'Process Automation', 'Warehouse Management', 'Fleet Tracking System',
        'Patient Portal Upgrade', 'Financial Risk Platform', 'Content Management', 'Video Conferencing',
        'Blockchain Pilot', 'AR Training Platform', 'Robotics Integration', 'Digital Twin POC',
        'Green IT Initiative', 'Zero Trust Security', 'Multi-Cloud Strategy', 'Real-Time Analytics',
        'Customer 360 View', 'Unified Commerce Platform', 'Smart Building IoT', 'Autonomous Testing',
        'Next-Gen Firewall', 'Database Migration', 'Legacy Modernization', 'Identity Management',
        'Revenue Intelligence', 'Contract Lifecycle Mgmt', 'Quality Assurance Suite', 'Asset Tracking',
        'Employee Experience', 'Learning Management', 'Sustainability Dashboard',
    ];

    let idx = 0;
    for (const sd of stageDistribution) {
        for (let i = 0; i < sd.count; i++) {
            const acct = accounts[idx % accounts.length];
            const owner = owners[idx % owners.length];
            const prob = Math.floor(sd.probMin + Math.random() * (sd.probMax - sd.probMin));
            const amount = [15000, 25000, 50000, 75000, 120000, 250000, 500000, 750000, 1200000, 2500000][Math.floor(Math.random() * 10)];
            const offsetDays = sd.closeOffset[0] + Math.floor(Math.random() * (sd.closeOffset[1] - sd.closeOffset[0]));
            const closeDate = sd.stage.startsWith('Closed') ? daysAgo(-offsetDays) : daysFromNow(offsetDays);
            const isStagnant = sd.stage === 'Qualified' && i < 3; // 3 stagnant deals
            const isOverdue = sd.stage === 'Negotiation' && i < 2; // 2 overdue deals
            const isHighRisk = sd.stage === 'Proposal' && i < 2; // 2 high-risk
            const slippedClose = sd.stage === 'Negotiation' && i >= 2 && i < 5; // 3 slipped
            opps.push({
                id: id('opp'), tenantId: T1, name: names[idx],
                accountId: acct.id, stage: sd.stage, amount,
                probability: prob, type: OPP_TYPES[idx % OPP_TYPES.length],
                technology: TECHNOLOGIES[idx % TECHNOLOGIES.length],
                expectedCloseDate: slippedClose ? daysAgo(Math.floor(5 + Math.random() * 15)) : closeDate,
                ownerId: owner, forecastCategory: sd.stage === 'Closed Won' ? 'Closed' : sd.stage === 'Closed Lost' ? 'Omitted' : FORECAST_CATEGORIES[Math.min(idx % 3, 2)],
                riskScore: isHighRisk ? 85 : isStagnant ? 70 : Math.floor(10 + Math.random() * 50),
                lastActivityDate: isStagnant ? daysAgo(45 + Math.floor(Math.random() * 30)) : daysAgo(Math.floor(Math.random() * 10)),
                nextStep: isOverdue ? 'OVERDUE: Follow up with decision maker' : 'Schedule next review',
                createdBy: owner, createdAt: daysAgo(Math.floor(30 + Math.random() * 180)),
                updatedAt: daysAgo(Math.floor(Math.random() * 7)), isDeleted: false,
            });
            idx++;
        }
    }
    return opps;
}

// ─── ACTIVITIES (190+) ──────────────────────────────────────────────────────
export function generateActivities(opps: { id: string; ownerId: string; stage: string }[]) {
    idCounter = 1;
    const activities: any[] = [];
    for (const opp of opps) {
        const count = opp.stage === 'Closed Won' ? 5 : opp.stage === 'Closed Lost' ? 3 : Math.floor(2 + Math.random() * 4);
        for (let j = 0; j < count; j++) {
            const dOffset = Math.floor(j * 7 + Math.random() * 14);
            const isCompleted = j < count - 1 || opp.stage.startsWith('Closed');
            const isOverdue = !isCompleted && dOffset > 14;
            activities.push({
                id: id('act'), tenantId: T1,
                type: ACTIVITY_TYPES[j % ACTIVITY_TYPES.length],
                subject: `${ACTIVITY_TYPES[j % ACTIVITY_TYPES.length]} — ${opp.stage} follow-up #${j + 1}`,
                opportunityId: opp.id, ownerId: opp.ownerId,
                scheduledDate: daysAgo(dOffset), completedDate: isCompleted ? daysAgo(dOffset - 1) : null,
                status: isCompleted ? 'Completed' : isOverdue ? 'Overdue' : 'Scheduled',
                notes: isOverdue ? 'OVERDUE — needs immediate attention' : `Routine ${ACTIVITY_TYPES[j % ACTIVITY_TYPES.length].toLowerCase()}`,
                durationMinutes: [15, 30, 30, 60, 15, 45, 120][j % 7],
                createdBy: opp.ownerId, createdAt: daysAgo(dOffset + 2),
                updatedAt: isCompleted ? daysAgo(dOffset - 1) : daysAgo(0), isDeleted: false,
            });
        }
    }
    return activities;
}

// ─── ORDERS + REVENUE (Won opps only) ───────────────────────────────────────
export function generateOrders(wonOpps: { id: string; accountId: string; amount: number; ownerId: string }[]) {
    idCounter = 1;
    const orders: any[] = [];
    const revenue: any[] = [];
    let revId = 1;
    for (const opp of wonOpps) {
        const orderId = id('ord');
        orders.push({
            id: orderId, tenantId: T1, orderNumber: `ORD-2026-${String(orders.length + 1).padStart(4, '0')}`,
            opportunityId: opp.id, accountId: opp.accountId,
            totalAmount: opp.amount, status: 'Fulfilled', orderDate: daysAgo(Math.floor(5 + Math.random() * 20)),
            ownerId: opp.ownerId, createdBy: opp.ownerId, createdAt: daysAgo(10), updatedAt: daysAgo(1), isDeleted: false,
        });
        // Multi-period revenue: split into 3-4 quarters
        const periods = Math.floor(3 + Math.random() * 2);
        const perPeriod = Math.floor(opp.amount / periods);
        for (let p = 0; p < periods; p++) {
            revenue.push({
                id: `rev-${String(revId++).padStart(3, '0')}`, tenantId: T1,
                opportunityId: opp.id, orderId, type: p === 0 ? 'Initial' : 'Recurring',
                amount: p === periods - 1 ? opp.amount - perPeriod * (periods - 1) : perPeriod,
                scheduleDate: daysFromNow(p * 90), period: `Q${(p % 4) + 1}-2026`,
                isRecognized: p === 0, createdBy: opp.ownerId, createdAt: daysAgo(5), updatedAt: daysAgo(0), isDeleted: false,
            });
        }
    }
    return { orders, revenue };
}

// ─── FORECAST SNAPSHOTS (8 weeks) ───────────────────────────────────────────
export function generateForecastSnapshots() {
    const snapshots: any[] = [];
    for (let week = 0; week < 8; week++) {
        const base = { pipeline: 4500000, bestCase: 2800000, commit: 1800000, closed: 900000 };
        const variance = () => 1 + (Math.random() * 0.2 - 0.1);
        snapshots.push({
            id: `snap-${String(week + 1).padStart(3, '0')}`, tenantId: T1,
            snapshotDate: daysAgo((7 - week) * 7), quarter: 'Q1-2026',
            pipelineValue: Math.floor(base.pipeline * variance() + week * 120000),
            bestCaseValue: Math.floor(base.bestCase * variance() + week * 80000),
            commitValue: Math.floor(base.commit * variance() + week * 50000),
            closedValue: Math.floor(base.closed + week * 150000),
            dealCount: 45 + week * 2, newDealsAdded: Math.floor(3 + Math.random() * 5),
            dealsSlipped: Math.floor(Math.random() * 3), dealsPulledIn: Math.floor(Math.random() * 2),
            overrideApplied: week >= 5, overrideAmount: week >= 5 ? Math.floor(200000 + Math.random() * 300000) : 0,
            createdBy: 'usr-001', createdAt: daysAgo((7 - week) * 7), updatedAt: daysAgo((7 - week) * 7), isDeleted: false,
        });
    }
    return snapshots;
}

// ─── AUDIT TRAIL (diverse entries) ──────────────────────────────────────────
export function generateAuditTrail(opps: { id: string; ownerId: string }[]) {
    idCounter = 1;
    const logs: any[] = [];
    const auditTypes = [
        { action: 'StageChange', field: 'stage', from: 'Lead', to: 'Qualified' },
        { action: 'StageChange', field: 'stage', from: 'Qualified', to: 'Proposal' },
        { action: 'StageChange', field: 'stage', from: 'Proposal', to: 'Negotiation' },
        { action: 'FieldEdit', field: 'amount', from: '50000', to: '75000' },
        { action: 'FieldEdit', field: 'probability', from: '30', to: '60' },
        { action: 'OwnerReassignment', field: 'ownerId', from: 'usr-004', to: 'usr-006' },
        { action: 'FieldEdit', field: 'expectedCloseDate', from: '2026-02-15', to: '2026-03-15' },
        { action: 'StageChange', field: 'stage', from: 'Negotiation', to: 'Closed Won' },
    ];
    for (let i = 0; i < Math.min(opps.length * 3, 120); i++) {
        const opp = opps[i % opps.length];
        const audit = auditTypes[i % auditTypes.length];
        logs.push({
            id: id('audit'), tenantId: T1, entityType: 'Opportunity', entityId: opp.id,
            action: audit.action, field: audit.field, oldValue: audit.from, newValue: audit.to,
            changedBy: opp.ownerId, changedAt: daysAgo(Math.floor(Math.random() * 60)),
            createdBy: opp.ownerId, createdAt: daysAgo(Math.floor(Math.random() * 60)),
            updatedAt: daysAgo(0), isDeleted: false,
        });
    }
    return logs;
}
