/**
 * E2E test for Event Bus + Field Audit Trail
 * Creates an account, updates it, and checks the field audit trail API
 */
const http = require('http');

function request(method, path, data) {
    return new Promise((resolve, reject) => {
        const opts = {
            hostname: 'localhost', port: 4000, path, method,
            headers: { 'Content-Type': 'application/json' },
        };
        if (data) opts.headers['Content-Length'] = Buffer.byteLength(JSON.stringify(data));
        const req = http.request(opts, (res) => {
            let chunks = '';
            res.on('data', (d) => chunks += d);
            res.on('end', () => {
                try { resolve(JSON.parse(chunks)); }
                catch { resolve(chunks); }
            });
        });
        req.on('error', reject);
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

const post = (path, data) => request('POST', path, data);
const patch = (path, data) => request('PATCH', path, data);
const get = (path) => request('GET', path);

async function test() {
    console.log('=== EVENT BUS + FIELD AUDIT TRAIL E2E TEST ===\n');

    // 1. Create account
    console.log('1. Creating account...');
    const acct = await post('/api/accounts', {
        name: 'Audit Test Corp',
        type: 'Customer',
        industry: 'Technology',
        ownerId: '00000000-0000-0000-0000-000000000001',
    });
    console.log(`   Account: ${acct.data?.id?.slice(0, 8)}... (${acct.success ? 'OK' : 'FAIL'})`);

    // 2. Update account (change name + industry)
    console.log('2. Updating account (name + industry)...');
    const updated = await patch(`/api/accounts/${acct.data.id}`, {
        name: 'Audit Test Corp - Updated',
        industry: 'Finance',
    });
    console.log(`   Updated: ${updated.success ? 'OK' : 'FAIL'}`);

    // 3. Create opportunity
    console.log('3. Creating opportunity...');
    const oppRes = await post('/api/opportunities', {
        name: 'Audit Trail Deal',
        accountId: acct.data.id,
        ownerId: '00000000-0000-0000-0000-000000000001',
        amount: 75000,
        expectedCloseDate: '2026-06-30T00:00:00.000Z',
    });
    const oppData = oppRes.data || oppRes;
    const oppId = oppData.id || oppData?.data?.id;
    console.log(`   Opp: ${oppId?.slice(0, 8)}... (${oppId ? 'OK' : 'FAIL'})`);
    if (!oppId) { console.log('   Response:', JSON.stringify(oppRes).slice(0, 300)); return; }

    // 4. Update opportunity stage → Negotiation
    console.log('4. Updating opp stage to Negotiation...');
    const stageUpdate = await patch(`/api/opportunities/${oppId}`, {
        stage: 'Negotiation',
    });
    console.log(`   Stage update: ${stageUpdate.success ? 'OK' : 'FAIL'}`);

    // 5. Wait a beat then query the field audit trail
    await new Promise(r => setTimeout(r, 500));

    console.log('\n5. Querying field audit trail for Account...');
    const acctAudit = await get(`/api/platform/field-audit/entity/Account/${acct.data.id}`);
    const acctChanges = acctAudit.data || [];
    console.log(`   Found ${acctChanges.length} field changes for Account`);
    for (const c of acctChanges.slice(0, 5)) {
        console.log(`     • ${c.fieldLabel}: ${c.oldValue} → ${c.newValue} [${c.changeSource}]`);
    }

    console.log('\n6. Querying field audit trail for Opportunity...');
    const oppAudit = await get(`/api/platform/field-audit/entity/Opportunity/${oppId}`);
    const oppChanges = oppAudit.data || [];
    console.log(`   Found ${oppChanges.length} field changes for Opportunity`);
    for (const c of oppChanges.slice(0, 10)) {
        console.log(`     • ${c.fieldLabel}: ${c.oldValue} → ${c.newValue} [${c.changeSource}]`);
    }

    // Verify
    console.log('\n=== RESULTS ===');
    const acctCreateChanges = acctChanges.filter(c => c.oldValue === null);
    const acctUpdateChanges = acctChanges.filter(c => c.oldValue !== null);
    console.log(`[${acctCreateChanges.length > 0 ? 'PASS' : 'FAIL'}] Account create tracked (${acctCreateChanges.length} fields)`);
    console.log(`[${acctUpdateChanges.length >= 2 ? 'PASS' : 'FAIL'}] Account update tracked (${acctUpdateChanges.length} fields changed)`);
    console.log(`[${oppChanges.length > 0 ? 'PASS' : 'FAIL'}] Opportunity create tracked (${oppChanges.filter(c => c.oldValue === null).length} fields)`);
    const stageChanges = oppChanges.filter(c => c.fieldName === 'stage');
    console.log(`[${stageChanges.length > 0 ? 'PASS' : 'FAIL'}] Stage change tracked`);
}

test().catch(e => { console.error(e); process.exit(1); });
