# SALES IQ 360 — API Reference

**Base URL:** `http://localhost:4000/api`
**Auth:** `Authorization: Bearer <token>` (set `SKIP_AUTH=true` in `.env` for dev mode)
**Tenant:** `x-tenant-id` header (auto-set via auth middleware in dev mode)

---

## Health Check
```
GET /api/health
→ { status: "ok", service: "sales-iq-360", timestamp: "..." }
```

---

## Dashboard
```
GET /api/dashboard
→ { success: true, data: { kpis, funnel, forecast, ownerPerformance, riskSummary } }
```

---

## Opportunities
```
GET    /api/opportunities              List (paginated)
GET    /api/opportunities/:id          Get by ID
POST   /api/opportunities              Create    { name, accountId, stage, amount, closeDate, ownerId }
PATCH  /api/opportunities/:id          Update
DELETE /api/opportunities/:id          Soft delete
PATCH  /api/opportunities/:id/stage    Change stage  { stage }
GET    /api/opportunities/account/:id  By account
```

## Accounts
```
GET    /api/accounts           List
GET    /api/accounts/:id       Get by ID
POST   /api/accounts           Create  { name, type, industry, ownerId }
PATCH  /api/accounts/:id       Update
DELETE /api/accounts/:id       Soft delete
GET    /api/accounts/search    Search  ?q=term
```

## Contacts
```
GET    /api/contacts               List
GET    /api/contacts/:id           Get by ID
POST   /api/contacts               Create  { firstName, lastName, email, accountId }
PATCH  /api/contacts/:id           Update
DELETE /api/contacts/:id           Soft delete
GET    /api/contacts/account/:id   By account
```

## Leads
```
GET    /api/leads               List
GET    /api/leads/:id           Get by ID
POST   /api/leads               Create  { firstName, lastName, email, company, source, ownerId }
PATCH  /api/leads/:id           Update
DELETE /api/leads/:id           Soft delete
POST   /api/leads/:id/convert   Convert → Account + Contact + optional Opportunity
```

## Activities
```
GET    /api/activities                  List
GET    /api/activities/:id              Get by ID
POST   /api/activities                  Create  { type, subject, opportunityId, scheduledDate }
PATCH  /api/activities/:id              Update
DELETE /api/activities/:id              Soft delete
GET    /api/activities/opportunity/:id   By opportunity
```

## Orders
```
GET    /api/orders                  List
GET    /api/orders/:id              Get by ID
POST   /api/orders                  Create  { opportunityId, accountId, totalAmount, orderDate }
PATCH  /api/orders/:id              Update
DELETE /api/orders/:id              Soft delete (Admin only)
GET    /api/orders/opportunity/:id  By opportunity
GET    /api/orders/account/:id      By account
```

---

## Pagination (all list endpoints)
Query params: `?page=1&pageSize=25&sortBy=createdAt&sortDir=desc`
Response: `{ success, data[], total, page, pageSize, totalPages, hasNext, hasPrevious }`

## Error Format
```json
{ "success": false, "error": "Message", "code": "ERROR_CODE", "details": {} }
```
Codes: `VALIDATION_ERROR` (422), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `INTERNAL_ERROR` (500)
