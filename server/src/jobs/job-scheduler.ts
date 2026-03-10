import cron from 'node-cron';
import { NightlyRiskJob } from './nightly-risk-job';
import { WeeklySnapshotJob } from './weekly-snapshot-job';
import logger from '../shared/utils/logger';

export function startJobScheduler(
    nightlyJob: NightlyRiskJob,
    weeklyJob: WeeklySnapshotJob
): void {
    // Nightly at 2:00 AM
    cron.schedule('0 2 * * *', async () => {
        logger.info('[Scheduler] Running nightly risk job');
        await nightlyJob.execute();
    });

    // Weekly on Monday at 6:00 AM
    cron.schedule('0 6 * * 1', async () => {
        logger.info('[Scheduler] Running weekly snapshot job');
        await weeklyJob.execute();
    });

    logger.info('[Scheduler] Job scheduler started: Nightly 2AM, Weekly Monday 6AM');
}
