# SALES IQ 360 — Migration Roadmap

## Current State: SharePoint Lists (via In-Memory Mock)

The system currently uses an **in-memory mock SharePoint client** for all data persistence.
This enables local development without needing SharePoint access. The mock implements
the same `ISharePointClient` interface that a real PnPjs adapter would use.

## Phase 1: Real SharePoint Client (Target: Week 4-6)

### What Changes
- Replace `InMemorySharePointClient` with a real PnPjs-based implementation
- Configure Azure AD app registration for user-delegated auth
- Create the 12 SharePoint lists with `SIQ_` prefixed columns

### SharePoint Lists to Provision
| List Name | Key Fields |
|-----------|-----------|
| SIQ_Tenants | Name, SubscriptionTier, MaxUsers |
| SIQ_Users | Email, DisplayName, AzureAdId, Role |
| SIQ_Accounts | Name, Type, Industry, OwnerId |
| SIQ_Contacts | FirstName, LastName, Email, AccountId |
| SIQ_Leads | FirstName, LastName, Company, Source, Status |
| SIQ_Opportunities | Name, AccountId, Stage, Amount, Probability |
| SIQ_Activities | Type, Subject, OpportunityId, Status |
| SIQ_StageHistory | OpportunityId, FromStage, ToStage |
| SIQ_Orders | OrderNumber, OpportunityId, TotalAmount |
| SIQ_RevenueSchedules | OpportunityId, Type, Amount |
| SIQ_ForecastSnapshots | Quarter, CommitValue, BestCaseValue |
| SIQ_AuditLogs | EntityType, EntityId, Action, Changes |

### Implementation Steps
1. Register Azure AD app with SharePoint.ReadWrite.All delegated permission
2. Implement `PnPSharePointClient` in `server/src/infrastructure/sharepoint/`
3. Add provisioning script: `scripts/provision-sharepoint-lists.ts`
4. Update `app.ts` to use real client when `NODE_ENV !== 'development'`
5. Test with a dev SharePoint tenant

---

## Phase 2: PostgreSQL Migration (Target: Week 8-12)

### Why Migrate
- SharePoint has 5,000 item view threshold limits
- No JOIN operations (expensive N+1 queries)
- Rate limiting on Microsoft Graph API
- No transactions (consistency issues on multi-entity operations like lead conversion)

### What Changes
The **repository interfaces remain unchanged**. Only the implementation layer changes:

```
server/src/infrastructure/
├── sharepoint/          # Existing
│   ├── base-sp.repository.ts
│   └── sp-*.repository.ts
└── postgres/            # NEW
    ├── base-pg.repository.ts
    ├── pg-*.repository.ts
    ├── migrations/
    │   ├── 001_create_tenants.sql
    │   ├── 002_create_users.sql
    │   └── ...
    └── connection-pool.ts
```

### Implementation Steps
1. Add `pg`, `pg-pool`, and migration tool (`node-pg-migrate`) dependencies
2. Create SQL migrations for all 12 tables (with proper FKs, indexes)
3. Implement `PgBaseRepository<T>` mirroring `BaseSPRepository`
4. Implement entity-specific PG repositories
5. Add `DATABASE_URL` env var, update `app.ts` DI to choose provider
6. Write data migration script: SP → PG

### Schema Design Principles
- UUID primary keys (compatible with existing `generateId()`)
- `tenant_id` column on every table with RLS policy
- Soft delete via `is_deleted` boolean + filtered indexes
- `created_at`, `updated_at` with `DEFAULT now()`
- Composite indexes on frequently filtered columns (e.g., `(tenant_id, stage)`)

---

## Phase 3: Multi-Tenant SaaS (Target: Week 16+)

### What Changes
- Tenant isolation via PostgreSQL Row-Level Security (RLS)
- Stripe integration for subscription billing
- Custom domain support per tenant
- Admin panel for tenant management

### Key Decisions
| Decision | Approach |
|----------|----------|
| Data isolation | Shared DB, separate schema per tenant (RLS) |
| Auth | Azure AD B2C or Auth0 for multi-tenant SSO |
| Billing | Stripe with plan tiers (Free / Pro / Enterprise) |
| Infrastructure | Container orchestration (Azure Container Apps) |

---

## Risk Factors

| Risk | Impact | Mitigation |
|------|--------|------------|
| SharePoint 5K threshold | Query failures at scale | Indexed columns + paginated queries |
| PG migration data loss | Data integrity | Run SP and PG in parallel (dual-write mode) |
| Auth token expiry | 401 cascades | Token refresh middleware on frontend |
| Multi-tenant data leak | Security breach | RLS policies + integration tests per tenant |
