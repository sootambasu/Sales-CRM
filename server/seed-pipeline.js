/**
 * Pipeline Seed Script
 * Creates 180 Activities → 180 Opportunities → 180 Orders (all ClosedWon)
 * Requires the backend server to be running on http://localhost:4000
 */
const http = require('http');

const DEV_USER = '00000000-0000-0000-0000-000000000001';

// ── Realistic company data ──────────────────────────────────────────────────
const COMPANIES = [
    'Acme Technologies', 'Bright Solutions', 'CloudNine Systems', 'DataForge Inc',
    'Evergreen Analytics', 'Fusion Dynamics', 'GlobalStack Corp', 'HyperLoop Labs',
    'InnovateTech', 'JetStream Digital', 'Keystone Networks', 'Luminary AI',
    'MegaByte Solutions', 'NovaStar Corp', 'Orion Platforms', 'PrimeGrid Tech',
    'QuantumLeap Inc', 'RapidScale Corp', 'SkyLinx Systems', 'TerraData Corp',
    'UltraVision Inc', 'Vertex Innovations', 'WavePoint Tech', 'Xenon Digital',
    'Yellowstone Solutions', 'Zenith Analytics', 'AlphaWave Corp', 'BlueShift Labs',
    'CyberPulse Inc', 'DeltaForce Tech', 'EchoStar Systems', 'FlexiCloud Corp',
    'GreenField AI', 'HaloTech Solutions', 'Ionic Platforms', 'Jupiter Networks',
    'Kinetic Systems', 'LightSpeed Corp', 'MicroNova Inc', 'NetVault Solutions',
    'OmniCore Tech', 'PulsePoint Corp', 'QuickSilver Labs', 'RedRock Systems',
    'SolarFlare Inc', 'TitanGrid Corp', 'UniVerse Tech', 'VoltEdge Solutions',
    'WhiteHawk Digital', 'ZeroLatency Corp', 'AstroTech Inc', 'BioMatrix Labs',
    'CoreLogic Solutions', 'DigiVault Corp', 'ElectraFlow Inc', 'FortressAI Corp',
    'GridPoint Systems', 'HexaCore Tech', 'InfoPeak Solutions', 'KryptonTech Inc',
];

const ACTIVITY_TYPES = ['Call', 'Email', 'Meeting', 'Task', 'Demo', 'Proposal'];
const ACTIVITY_SUBJECTS = [
    'Initial Discovery Call', 'Product Demo Session', 'Requirements Gathering',
    'Technical Deep Dive', 'Executive Briefing', 'Follow-up Discussion',
    'Proposal Walkthrough', 'Contract Review Call', 'Stakeholder Alignment',
    'Budget Discussion', 'Implementation Planning', 'ROI Analysis Meeting',
    'Partnership Strategy Call', 'Solution Architecture Review', 'Pilot Program Setup',
    'Success Metrics Review', 'Final Negotiations', 'Deal Closure Meeting',
    'Onboarding Kickoff', 'Value Proposition Demo',
];

const OPP_SUFFIXES = [
    'Enterprise License', 'Platform Migration', 'Cloud Transformation',
    'Digital Upgrade', 'Analytics Suite', 'Security Package',
    'Integration Bundle', 'Premium Support', 'Growth Plan', 'AI Implementation',
    'Data Pipeline', 'Compliance Suite', 'DevOps Toolkit', 'API Gateway',
    'Monitoring Solution', 'Automation Package', 'Custom Development', 'SaaS Migration',
];

const INDUSTRIES = ['Technology', 'Finance', 'Healthcare', 'Manufacturing', 'Retail', 'Energy', 'Education', 'Logistics'];

// ── HTTP helpers ────────────────────────────────────────────────────────────
function request(method, path, data) {
    return new Promise((resolve, reject) => {
        const opts = {
            hostname: 'localhost', port: 4000, path, method,
            headers: { 'Content-Type': 'application/json' },
        };
        if (data) {
            const body = JSON.stringify(data);
            opts.headers['Content-Length'] = Buffer.byteLength(body);
        }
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

function randomItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomAmount() { return Math.round((10000 + Math.random() * 490000) / 1000) * 1000; } // $10K-$500K, rounded

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── Main ────────────────────────────────────────────────────────────────────
async function seed() {
    console.log('=== PIPELINE SEED: 180 Activities → 180 Opportunities → 180 Orders ===\n');

    // Step 1: Create accounts (we'll reuse them across activities)
    console.log('Step 1: Creating accounts...');
    const accountIds = [];
    for (let i = 0; i < COMPANIES.length; i++) {
        const res = await post('/api/accounts', {
            name: COMPANIES[i],
            type: randomItem(['Prospect', 'Customer', 'Partner']),
            industry: randomItem(INDUSTRIES),
            ownerId: DEV_USER,
        });
        if (res.success) {
            accountIds.push(res.data.id);
        } else {
            console.log(`  WARN: Account ${COMPANIES[i]} failed:`, res.error);
        }
        if (i % 20 === 0) process.stdout.write(`  ${i}/${COMPANIES.length} accounts...`);
    }
    console.log(`\n  ✅ Created ${accountIds.length} accounts\n`);

    if (accountIds.length === 0) {
        console.log('ERROR: No accounts created, stopping.');
        return;
    }

    // Step 2: Create 180 Activities with createOpportunity=true
    console.log('Step 2: Creating 180 activities with auto-opportunity...');
    const opportunityIds = [];
    let activityCount = 0;
    let failCount = 0;

    for (let i = 0; i < 180; i++) {
        const companyIdx = i % COMPANIES.length;
        const companyName = COMPANIES[companyIdx];
        const accountId = accountIds[i % accountIds.length];
        const actType = ACTIVITY_TYPES[i % ACTIVITY_TYPES.length];
        const subject = ACTIVITY_SUBJECTS[i % ACTIVITY_SUBJECTS.length];
        const oppSuffix = OPP_SUFFIXES[i % OPP_SUFFIXES.length];
        const amount = randomAmount();

        const res = await post('/api/activities', {
            type: actType,
            subject: `${subject} — ${companyName}`,
            status: 'Completed',
            accountId: accountId,
            ownerId: DEV_USER,
            createOpportunity: true,
            opportunityName: `${companyName} — ${oppSuffix}`,
            opportunityAmount: amount,
        });

        if (res.success && res.data?.createdOpportunityId) {
            opportunityIds.push(res.data.createdOpportunityId);
            activityCount++;
        } else {
            failCount++;
            if (failCount <= 3) console.log(`  WARN [${i}]:`, JSON.stringify(res).slice(0, 200));
        }

        if ((i + 1) % 30 === 0) {
            console.log(`  ${i + 1}/180 activities created (${opportunityIds.length} opps)...`);
        }
    }
    console.log(`  ✅ Created ${activityCount} activities → ${opportunityIds.length} opportunities (${failCount} failed)\n`);

    // Step 3: Advance all opportunities through stages to ClosedWon
    console.log('Step 3: Advancing opportunities to ClosedWon (auto-creates Orders)...');
    const stageSequence = ['Qualification', 'NeedsAnalysis', 'Proposal', 'Negotiation', 'ClosedWon'];
    let orderCount = 0;

    for (let i = 0; i < opportunityIds.length; i++) {
        const oppId = opportunityIds[i];

        // Walk through each stage sequentially
        for (const stage of stageSequence) {
            const res = await patch(`/api/opportunities/${oppId}`, { stage });
            if (!res.success) {
                console.log(`  WARN: Stage ${stage} failed for ${oppId}:`, res.error);
                break;
            }
        }
        orderCount++;

        if ((i + 1) % 30 === 0) {
            console.log(`  ${i + 1}/${opportunityIds.length} opportunities advanced to ClosedWon...`);
        }
    }
    console.log(`  ✅ Advanced ${orderCount} opportunities to ClosedWon\n`);

    // Step 4: Verify counts
    console.log('Step 4: Verifying final counts...');
    const activitiesRes = await get('/api/activities?pageSize=1');
    const oppsRes = await get('/api/opportunities?pageSize=1');
    const ordersRes = await get('/api/orders?pageSize=1');

    const totalActivities = activitiesRes.totalCount || activitiesRes.data?.length || '?';
    const totalOpps = oppsRes.totalCount || oppsRes.data?.length || '?';
    const totalOrders = ordersRes.totalCount || ordersRes.data?.length || '?';

    console.log(`  Activities: ${totalActivities}`);
    console.log(`  Opportunities: ${totalOpps}`);
    console.log(`  Orders: ${totalOrders}`);

    console.log('\n=== SEED COMPLETE ===');
    console.log(`Pipeline: ${activityCount} Activities → ${opportunityIds.length} Opportunities → ${orderCount} Orders`);
}

seed().catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
});
