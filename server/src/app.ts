// ─── SALES IQ 360 — Express Application Bootstrap ────────────────────────────
// Assembles all layers: middleware → routes → DI → jobs
// ──────────────────────────────────────────────────────────────────────────────

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { appConfig } from './config/app.config';
import { authMiddleware } from './shared/middleware/auth.middleware';
import { tenantMiddleware } from './shared/middleware/tenant.middleware';
import { rateLimitMiddleware } from './shared/middleware/rate-limit.middleware';
import { errorHandlerMiddleware } from './shared/middleware/error-handler.middleware';
import { cacheControlMiddleware } from './shared/middleware/cache-control.middleware';
import { requestTimingMiddleware } from './shared/middleware/request-timing.middleware';
import compression from 'compression';
import logger from './shared/utils/logger';

// Infrastructure
import { getSharePointClient } from './infrastructure/sharepoint/sharepoint.client';
import { InProcessEventBus } from './infrastructure/event-bus/event-bus';

// SharePoint Repositories
import { SPOpportunityRepository } from './infrastructure/sharepoint/sp-opportunity.repository';
import { SPAccountRepository } from './infrastructure/sharepoint/sp-account.repository';
import { SPContactRepository } from './infrastructure/sharepoint/sp-contact.repository';
import { SPLeadRepository } from './infrastructure/sharepoint/sp-lead.repository';
import { SPUserRepository } from './infrastructure/sharepoint/sp-user.repository';
import { SPActivityRepository } from './infrastructure/sharepoint/sp-activity.repository';
import { SPStageHistoryRepository } from './infrastructure/sharepoint/sp-stage-history.repository';
import { SPOrderRepository } from './infrastructure/sharepoint/sp-order.repository';
import { SPRevenueScheduleRepository, SPForecastSnapshotRepository, SPAuditLogRepository, SPTenantRepository } from './infrastructure/sharepoint/sp-remaining.repository';
import { SPFieldAuditRepository } from './infrastructure/sharepoint/sp-field-audit.repository';

// Platform — Field Audit
import { FieldAuditInterceptor } from './platform/field-audit/field-audit.interceptor';
import { FieldAuditService } from './platform/field-audit/field-audit.service';
import { FieldAuditController } from './platform/field-audit/field-audit.controller';
import { createFieldAuditRoutes } from './platform/field-audit/field-audit.routes';

// Platform — Schema Engine
import { SPObjectDefinitionRepository, SPFieldDefinitionRepository, SPPicklistRepository, SPRelationshipRepository, SPValidationRuleRepository } from './infrastructure/sharepoint/sp-schema-engine.repository';
import { SchemaResolver } from './platform/schema-engine/schema-resolver';
import { SchemaEngineService } from './platform/schema-engine/schema-engine.service';
import { SchemaEngineController } from './platform/schema-engine/schema-engine.controller';
import { createSchemaEngineRoutes } from './platform/schema-engine/schema-engine.routes';

// Platform — Field-Level Security
import { SPFieldPermissionRepository } from './infrastructure/sharepoint/sp-field-security.repository';
import { FieldSecurityService } from './platform/field-security/field-security.service';
import { createFieldSecurityMiddleware } from './platform/field-security/field-security.middleware';
import { FieldSecurityController } from './platform/field-security/field-security.controller';
import { createFieldSecurityRoutes } from './platform/field-security/field-security.routes';

// Platform — Approval Engine
import { SPApprovalProcessRepository, SPApprovalInstanceRepository } from './infrastructure/sharepoint/sp-approval-engine.repository';
import { ApprovalEngineService } from './platform/approval-engine/approval-engine.service';
import { ApprovalEngineController } from './platform/approval-engine/approval-engine.controller';
import { createApprovalEngineRoutes } from './platform/approval-engine/approval-engine.routes';

// Platform — Territory Management
import { SPTerritoryRepository, SPTerritoryAssignmentRepository, SPAccountTerritoryRepository, SPTerritoryRuleRepository } from './infrastructure/sharepoint/sp-territory.repository';
import { TerritoryService } from './platform/territory/territory.service';
import { TerritoryController } from './platform/territory/territory.controller';
import { createTerritoryRoutes } from './platform/territory/territory.routes';

// Platform — Hierarchical Forecasting
import { SPForecastDefinitionRepository, SPForecastEntryRepository, SPForecastAdjustmentRepository } from './infrastructure/sharepoint/sp-hierarchical-forecast.repository';
import { HierarchicalForecastService } from './platform/hierarchical-forecast/forecast.service';
import { HierarchicalForecastController } from './platform/hierarchical-forecast/forecast.controller';
import { createHierarchicalForecastRoutes } from './platform/hierarchical-forecast/forecast.routes';

// Platform — Report Engine
import { SPReportRepository, SPDashboardRepository, SPReportFolderRepository } from './infrastructure/sharepoint/sp-report-engine.repository';
import { ReportEngineService } from './platform/report-engine/report-engine.service';
import { ReportEngineController } from './platform/report-engine/report-engine.controller';
import { createReportEngineRoutes } from './platform/report-engine/report-engine.routes';

// Platform — Bulk Operations
import { SPBulkJobRepository } from './infrastructure/sharepoint/sp-bulk-operations.repository';
import { BulkOperationsService } from './platform/bulk-operations/bulk-operations.service';
import { BulkOperationsController } from './platform/bulk-operations/bulk-operations.controller';
import { createBulkOperationsRoutes } from './platform/bulk-operations/bulk-operations.routes';

// Services
import { OpportunityService } from './modules/opportunities/opportunity.service';
import { AccountService } from './modules/accounts/account.service';
import { ActivityService } from './modules/activities/activity.service';
import { DashboardService } from './modules/dashboard/dashboard.service';
import { ContactService } from './modules/contacts/contact.service';
import { LeadService } from './modules/leads/lead.service';
import { OrderService } from './modules/orders/order.service';

// Controllers
import { OpportunityController } from './modules/opportunities/opportunity.controller';
import { AccountController } from './modules/accounts/account.controller';
import { ActivityController } from './modules/activities/activity.controller';
import { DashboardController } from './modules/dashboard/dashboard.controller';
import { ContactController } from './modules/contacts/contact.controller';
import { LeadController } from './modules/leads/lead.controller';
import { OrderController } from './modules/orders/order.controller';

// Routes
import { createOpportunityRoutes } from './modules/opportunities/opportunity.routes';
import { createAccountRoutes } from './modules/accounts/account.routes';
import { createActivityRoutes } from './modules/activities/activity.routes';
import { createDashboardRoutes } from './modules/dashboard/dashboard.routes';
import { createContactRoutes } from './modules/contacts/contact.routes';
import { createLeadRoutes } from './modules/leads/lead.routes';
import { createOrderRoutes } from './modules/orders/order.routes';

// Jobs
import { NightlyRiskJob } from './jobs/nightly-risk-job';
import { WeeklySnapshotJob } from './jobs/weekly-snapshot-job';
import { startJobScheduler } from './jobs/job-scheduler';
import { seedDemoData } from './seed/demo-seeder';

// ──────────────────────────────────────────────────────────────────────────────
// 1. Initialize SharePoint Client
// ──────────────────────────────────────────────────────────────────────────────
const spClient = getSharePointClient();

// Seed demo data in development mode
if (process.env.NODE_ENV !== 'production') {
    seedDemoData(spClient).catch(err => logger.error('Demo seed failed:', err));
}

// ──────────────────────────────────────────────────────────────────────────────
// 2. Create Repository Instances (DI Composition Root)
// ──────────────────────────────────────────────────────────────────────────────
const tenantRepo = new SPTenantRepository(spClient);
const userRepo = new SPUserRepository(spClient);
const accountRepo = new SPAccountRepository(spClient);
const contactRepo = new SPContactRepository(spClient);
const leadRepo = new SPLeadRepository(spClient);
const opportunityRepo = new SPOpportunityRepository(spClient);
const stageHistoryRepo = new SPStageHistoryRepository(spClient);
const activityRepo = new SPActivityRepository(spClient);
const orderRepo = new SPOrderRepository(spClient);
const revenueRepo = new SPRevenueScheduleRepository(spClient);
const snapshotRepo = new SPForecastSnapshotRepository(spClient);
const auditLogRepo = new SPAuditLogRepository(spClient);
const fieldAuditRepo = new SPFieldAuditRepository(spClient);
const objectDefRepo = new SPObjectDefinitionRepository(spClient);
const fieldDefRepo = new SPFieldDefinitionRepository(spClient);
const picklistRepo = new SPPicklistRepository(spClient);
const relationshipRepo = new SPRelationshipRepository(spClient);
const validationRuleRepo = new SPValidationRuleRepository(spClient);
const fieldPermissionRepo = new SPFieldPermissionRepository(spClient);
const approvalProcessRepo = new SPApprovalProcessRepository(spClient);
const approvalInstanceRepo = new SPApprovalInstanceRepository(spClient);
const territoryRepo = new SPTerritoryRepository(spClient);
const territoryAssignmentRepo = new SPTerritoryAssignmentRepository(spClient);
const accountTerritoryRepo = new SPAccountTerritoryRepository(spClient);
const territoryRuleRepo = new SPTerritoryRuleRepository(spClient);
const forecastDefRepo = new SPForecastDefinitionRepository(spClient);
const forecastEntryRepo = new SPForecastEntryRepository(spClient);
const forecastAdjustmentRepo = new SPForecastAdjustmentRepository(spClient);
const reportRepo = new SPReportRepository(spClient);
const dashboardRepo = new SPDashboardRepository(spClient);
const reportFolderRepo = new SPReportFolderRepository(spClient);
const bulkJobRepo = new SPBulkJobRepository(spClient);

// ──────────────────────────────────────────────────────────────────────────────
// 2b. Initialize Event Bus (P0 Platform Foundation)
// ──────────────────────────────────────────────────────────────────────────────
const eventBus = new InProcessEventBus();

// Subscribe platform handlers
const fieldAuditInterceptor = new FieldAuditInterceptor(fieldAuditRepo);
eventBus.subscribe('RecordCreated' as any, fieldAuditInterceptor);
eventBus.subscribe('RecordUpdated' as any, fieldAuditInterceptor);

// ──────────────────────────────────────────────────────────────────────────────
// 3. Create Service Instances
// ──────────────────────────────────────────────────────────────────────────────
const orderService = new OrderService(orderRepo, auditLogRepo);
const opportunityService = new OpportunityService(opportunityRepo, stageHistoryRepo, auditLogRepo, orderService, eventBus);
const accountService = new AccountService(accountRepo, auditLogRepo, eventBus);
const leadService = new LeadService(leadRepo, accountRepo, contactRepo, opportunityRepo, auditLogRepo);
const activityService = new ActivityService(activityRepo, opportunityRepo, auditLogRepo, leadService);
const dashboardService = new DashboardService(opportunityRepo, snapshotRepo, accountRepo, activityRepo);
const contactService = new ContactService(contactRepo, auditLogRepo);

// Platform Services
const fieldAuditService = new FieldAuditService(fieldAuditRepo);
const schemaResolver = new SchemaResolver(objectDefRepo, fieldDefRepo, relationshipRepo, validationRuleRepo);
const schemaEngineService = new SchemaEngineService(
    objectDefRepo, fieldDefRepo, picklistRepo, relationshipRepo, validationRuleRepo, schemaResolver
);
const fieldSecurityService = new FieldSecurityService(fieldPermissionRepo);

const approvalEngineService = new ApprovalEngineService(approvalProcessRepo, approvalInstanceRepo, eventBus);
const territoryService = new TerritoryService(territoryRepo, territoryAssignmentRepo, accountTerritoryRepo, territoryRuleRepo);
const forecastService = new HierarchicalForecastService(forecastDefRepo, forecastEntryRepo, forecastAdjustmentRepo);
const reportEngineService = new ReportEngineService(reportRepo, dashboardRepo, reportFolderRepo);
const bulkOpsService = new BulkOperationsService(bulkJobRepo, eventBus);

// ──────────────────────────────────────────────────────────────────────────────
// 4. Create Controller Instances
// ──────────────────────────────────────────────────────────────────────────────
const opportunityController = new OpportunityController(opportunityService);
const accountController = new AccountController(accountService);
const activityController = new ActivityController(activityService);
const dashboardController = new DashboardController(dashboardService);
const contactController = new ContactController(contactService);
const leadController = new LeadController(leadService);
const orderController = new OrderController(orderService);
const fieldAuditController = new FieldAuditController(fieldAuditService);
const schemaEngineController = new SchemaEngineController(schemaEngineService);
const fieldSecurityController = new FieldSecurityController(fieldSecurityService);
const approvalEngineController = new ApprovalEngineController(approvalEngineService);
const territoryController = new TerritoryController(territoryService);
const forecastController = new HierarchicalForecastController(forecastService);
const reportEngineController = new ReportEngineController(reportEngineService);
const bulkOpsController = new BulkOperationsController(bulkOpsService);

// ──────────────────────────────────────────────────────────────────────────────
// 5. Create Express App
// ──────────────────────────────────────────────────────────────────────────────
const app = express();

// Global middleware
app.use(compression());
app.use(requestTimingMiddleware);
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(rateLimitMiddleware);
app.use(cacheControlMiddleware);

// Health check (no auth)
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'sales-iq-360', timestamp: new Date().toISOString() });
});

// Auth + Tenant middleware for all /api routes
app.use('/api', authMiddleware, tenantMiddleware);

// Field-Level Security middleware (after auth, before routes)
app.use(createFieldSecurityMiddleware(fieldSecurityService));

// Mount module routes
app.use('/api/opportunities', createOpportunityRoutes(opportunityController));
app.use('/api/accounts', createAccountRoutes(accountController));
app.use('/api/activities', createActivityRoutes(activityController));
app.use('/api/dashboard', createDashboardRoutes(dashboardController));
app.use('/api/contacts', createContactRoutes(contactController));
app.use('/api/leads', createLeadRoutes(leadController));
app.use('/api/orders', createOrderRoutes(orderController));

// Platform routes
app.use('/api/platform/field-audit', createFieldAuditRoutes(fieldAuditController));
app.use('/api/platform/schema', createSchemaEngineRoutes(schemaEngineController));
app.use('/api/platform/field-security', createFieldSecurityRoutes(fieldSecurityController));
app.use('/api/platform/approvals', createApprovalEngineRoutes(approvalEngineController));
app.use('/api/platform/territories', createTerritoryRoutes(territoryController));
app.use('/api/platform/forecasts', createHierarchicalForecastRoutes(forecastController));
app.use('/api/platform/reports', createReportEngineRoutes(reportEngineController));
app.use('/api/platform/bulk', createBulkOperationsRoutes(bulkOpsController));

// Centralized error handling
app.use(errorHandlerMiddleware);

// ──────────────────────────────────────────────────────────────────────────────
// 6. Start Background Jobs
// ──────────────────────────────────────────────────────────────────────────────
const nightlyJob = new NightlyRiskJob(opportunityRepo, tenantRepo, auditLogRepo);
const weeklyJob = new WeeklySnapshotJob(opportunityRepo, snapshotRepo, tenantRepo);
startJobScheduler(nightlyJob, weeklyJob);

// ──────────────────────────────────────────────────────────────────────────────
// 7. Start Server
// ──────────────────────────────────────────────────────────────────────────────
app.listen(appConfig.port, () => {
    logger.info(`🚀 SALES IQ 360 API running on port ${appConfig.port}`);
    logger.info(`   Environment: ${appConfig.nodeEnv}`);
    logger.info(`   Health check: http://localhost:${appConfig.port}/api/health`);
});

export default app;
