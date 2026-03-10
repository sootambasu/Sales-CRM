// ─── SALES IQ 360 — Seed Runner ──────────────────────────────────────────────
// Orchestrates seeding via HTTP against the running server.
// Usage: npx ts-node src/seed/seed-runner.ts
// ──────────────────────────────────────────────────────────────────────────────

import { TENANTS, USERS, TERRITORIES } from './master-data';
import {
    generateAccounts, generateContacts, generateLeads,
    generateOpportunities, generateActivities, generateOrders,
    generateForecastSnapshots, generateAuditTrail,
} from './transaction-data';

const BASE = process.env.API_URL || 'http://localhost:4000/api';
const HEADERS = {
    'Content-Type': 'application/json',
    'x-tenant-id': 'tenant-001',
    'Authorization': 'Bearer dev-token',
};

async function post(path: string, body: unknown) {
    const res = await fetch(`${BASE}${path}`, {
        method: 'POST', headers: HEADERS, body: JSON.stringify(body),
    });
    if (!res.ok) {
        const text = await res.text();
        console.error(`  ✗ POST ${path} → ${res.status}: ${text.slice(0, 200)}`);
    }
    return res;
}

async function seedBatch(label: string, path: string, records: any[]) {
    console.log(`\n📦 Seeding ${label} (${records.length} records)...`);
    let ok = 0, fail = 0;
    for (const rec of records) {
        const res = await post(path, rec);
        if (res.ok) ok++; else fail++;
    }
    console.log(`  ✓ ${ok} created, ${fail} failed`);
}

async function main() {
    console.log('═══════════════════════════════════════════════════════════');
    console.log('  SALES IQ 360 — Enterprise Seed Runner');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`  Target: ${BASE}`);
    console.log(`  Tenant: ${TENANTS[0].name}\n`);

    // 1. Master Data
    const accounts = generateAccounts();
    const contacts = generateContacts(accounts);
    const leads = generateLeads();
    const opps = generateOpportunities(accounts);
    const activities = generateActivities(opps);
    const wonOpps = opps.filter(o => o.stage === 'Closed Won');
    const { orders, revenue } = generateOrders(wonOpps);
    const forecasts = generateForecastSnapshots();
    const auditLogs = generateAuditTrail(opps);

    // 2. Seed in dependency order
    await seedBatch('Accounts', '/accounts', accounts);
    await seedBatch('Contacts', '/contacts', contacts);
    await seedBatch('Leads', '/leads', leads);
    await seedBatch('Opportunities', '/opportunities', opps);
    await seedBatch('Activities', '/activities', activities);
    await seedBatch('Orders', '/orders', orders);

    // 3. Summary
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  Seed Summary');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`  Accounts:     ${accounts.length}`);
    console.log(`  Contacts:     ${contacts.length}`);
    console.log(`  Leads:        ${leads.length}`);
    console.log(`  Opportunities:${opps.length}`);
    console.log(`  Activities:   ${activities.length}`);
    console.log(`  Orders:       ${orders.length}`);
    console.log(`  Revenue:      ${revenue.length}`);
    console.log(`  Forecasts:    ${forecasts.length}`);
    console.log(`  Audit Logs:   ${auditLogs.length}`);
    console.log(`  TOTAL:        ${accounts.length + contacts.length + leads.length + opps.length + activities.length + orders.length + revenue.length + forecasts.length + auditLogs.length}`);
    console.log('═══════════════════════════════════════════════════════════\n');
}

main().catch(err => { console.error('Seed failed:', err); process.exit(1); });
