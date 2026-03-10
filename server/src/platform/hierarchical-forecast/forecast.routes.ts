import { Router } from 'express';
import { HierarchicalForecastController } from './forecast.controller';

export function createHierarchicalForecastRoutes(controller: HierarchicalForecastController): Router {
    const router = Router();

    router.get('/definitions', controller.listDefinitions);
    router.post('/definitions', controller.createDefinition);

    router.post('/entries', controller.createEntry);
    router.get('/entries/:forecastDefId/:periodKey', controller.getEntriesByPeriod);

    router.post('/entries/:entryId/adjust', controller.adjustForecast);
    router.get('/entries/:entryId/adjustments', controller.getAdjustmentHistory);

    router.get('/rollup/:forecastDefId/:periodKey', controller.getHierarchicalRollup);
    router.get('/summary/:forecastDefId/:periodKey', controller.getPeriodSummary);

    return router;
}
