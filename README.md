# SALES IQ 360 — Enterprise CRM Platform

A production-grade, multi-tenant CRM platform built with **React + TypeScript** (frontend) and **Node.js + Express + TypeScript** (backend). Designed for SharePoint-first deployment with a clear migration path to PostgreSQL.

## Quick Start

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Backend
```bash
cd server
cp .env.example .env    # SKIP_AUTH=true for dev mode
npm install
npm run dev              # → http://localhost:4000
```

### Frontend
```bash
cd client
npm install
npm run dev              # → http://localhost:5173 (proxies API to :4000)
```

## Architecture

```
┌─────────────────────┐         ┌──────────────────────────────┐
│ React + Vite        │  proxy  │ Express API                  │
│ MUI · Zustand · RQ  │ ──────▸ │ Auth · Tenant · RBAC         │
│ Port 5173           │         │ Port 4000                    │
└─────────────────────┘         └──────────┬───────────────────┘
                                           │
                                ┌──────────▼───────────────────┐
                                │ Repository Layer             │
                                │ ┌───────────┐ ┌───────────┐ │
                                │ │ SharePoint│ │ PostgreSQL│ │
                                │ │ (current) │ │ (planned) │ │
                                │ └───────────┘ └───────────┘ │
                                └──────────────────────────────┘
```

## Project Structure
```
sales-iq-360/
├── client/                    # React frontend
│   ├── src/
│   │   ├── app/               # App root, theme, router
│   │   ├── components/        # Layout (AppLayout, Sidebar)
│   │   ├── hooks/             # TanStack Query hooks
│   │   ├── pages/             # 8 pages
│   │   ├── services/          # API client + service modules
│   │   └── store/             # Zustand stores
│   └── vite.config.ts
├── server/                    # Express backend
│   ├── src/
│   │   ├── config/            # App, auth, SharePoint config
│   │   ├── infrastructure/    # SharePoint client + mapper
│   │   ├── modules/           # 7 domain modules
│   │   │   ├── opportunities/
│   │   │   ├── accounts/
│   │   │   ├── contacts/
│   │   │   ├── leads/
│   │   │   ├── activities/
│   │   │   ├── orders/
│   │   │   └── dashboard/
│   │   ├── engines/           # Risk, Forecast, Stage Transition
│   │   ├── jobs/              # Background jobs + scheduler
│   │   └── shared/            # Types, middleware, errors, utils
│   └── .env
├── API_REFERENCE.md
└── MIGRATION_ROADMAP.md
```

## Key Features

| Feature | Details |
|---------|---------|
| **8 Frontend Pages** | Dashboard, Opportunities, Accounts, Contacts, Leads, Activities, Orders, Admin |
| **7 API Modules** | Full CRUD with pagination, search, validation |
| **Business Engines** | Risk scoring, forecast classification, stage transition management |
| **Lead Conversion** | One-click conversion to Account + Contact + optional Opportunity |
| **Background Jobs** | Nightly risk recalculation, weekly forecast snapshots |
| **Security** | Azure AD JWT, RBAC (Admin/Manager/Rep/Viewer), tenant isolation |
| **Performance** | gzip compression, cache-control headers, request timing |
| **Theme** | Auto-detect (light/dark/system) with QBA brand colors |

## Documentation
- [API Reference](./API_REFERENCE.md)
- [Migration Roadmap](./MIGRATION_ROADMAP.md)

## License
Proprietary — SALES IQ 360
