import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { JobsProcessingService } from '../jobsProgressing/jobsProcessing.service';
import { TomManagerService, type TomPdfUpload } from './tomManager.service';

type TomProcessingJob = {
  id: string;
  userId: string;
  tomId: string;
  pdf: TomPdfUpload;
};

const MAX_ACTIVE_AND_QUEUED_JOBS = 3;
const TOM_PROCESSING_TIMEOUT_MS = 60 * 60 * 1000;

@Injectable()
export class TomProcessingQueueService {
  private readonly logger = new Logger(TomProcessingQueueService.name);
  private readonly pendingJobs: TomProcessingJob[] = [];
  private activeJobId: string | null = null;
  private reservedJobCount = 0;
  private isProcessing = false;
  private isCleaningStaleToms = false;

  constructor(
    private readonly tomManagerService: TomManagerService,
    private readonly jobsProcessing: JobsProcessingService,
  ) {}

  async enqueue(
    userId: string,
    pdf: TomPdfUpload | undefined,
  ): Promise<{ jobId: string; tomId: string }> {
    this.tomManagerService.validatePdfUpload(pdf);
    if (
      this.pendingJobs.length +
        Number(this.activeJobId !== null) +
        this.reservedJobCount >=
      MAX_ACTIVE_AND_QUEUED_JOBS
    ) {
      throw new ServiceUnavailableException(
        'The PDF processing queue is full. Please try again later.',
      );
    }

    this.reservedJobCount += 1;
    let created: { jobId: string; tomId: string };
    let createdJobId: string | undefined;
    try {
      createdJobId = await this.jobsProcessing.createJob(userId);
      const tom = await this.tomManagerService.createPendingTom(
        userId,
        pdf.originalname,
        createdJobId,
      );
      created = { jobId: createdJobId, tomId: tom.id };
    } catch (error) {
      if (createdJobId) {
        this.jobsProcessing.runInJob(userId, createdJobId, () =>
          this.jobsProcessing.dispatchEvent({
            type: 'error',
            stage: 'failed',
            message: 'Could not create the Tom processing record.',
          }),
        );
      }
      this.reservedJobCount -= 1;
      throw error;
    }
    this.reservedJobCount -= 1;

    const { jobId: queuedJobId, tomId } = created;
    this.pendingJobs.push({ id: queuedJobId, userId, tomId, pdf });
    this.jobsProcessing.runInJob(userId, queuedJobId, () =>
      this.jobsProcessing.dispatchEvent({
        type: 'queued',
        stage: 'queued',
        current: 0,
        total: 0,
        message: `Waiting in queue (position ${this.pendingJobs.length}).`,
      }),
    );
    void this.processQueue();
    return { jobId: queuedJobId, tomId };
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessing) return;
    this.isProcessing = true;

    try {
      while (this.pendingJobs.length) {
        const job = this.pendingJobs.shift();
        if (!job) continue;

        this.activeJobId = job.id;
        try {
          await this.jobsProcessing.runInJob(
            job.userId,
            job.id,
            async () => {
              try {
                this.jobsProcessing.dispatchEvent({
                  type: 'process',
                  stage: 'starting',
                  current: 0,
                  total: 0,
                  message: 'PDF processing started.',
                });
                await this.tomManagerService.createTomFromPdf(
                  job.userId,
                  job.tomId,
                  job.pdf,
                );
                this.jobsProcessing.dispatchEvent({
                  type: 'complete',
                  stage: 'completed',
                  current: 1,
                  total: 1,
                  message: 'PDF processing completed.',
                });
              } catch (error) {
                const errorMessage =
                  error instanceof Error ? error.message : 'Unknown error';
                this.logger.error(
                  `PDF processing job failed (jobId=${job.id}): ${errorMessage}`,
                );
                try {
                  await this.tomManagerService.deleteTom(
                    job.userId,
                    job.tomId,
                  );
                } catch (cleanupError) {
                  this.logger.error(
                    `Failed to delete failed Tom (tomId=${job.tomId}): ${
                      cleanupError instanceof Error
                        ? cleanupError.message
                        : 'Unknown error'
                    }`,
                  );
                }
                this.jobsProcessing.dispatchEvent({
                  type: 'error',
                  stage: 'failed',
                  message: errorMessage.slice(0, 300),
                });
              }
            },
          );
        } finally {
          this.activeJobId = null;
        }
      }
    } finally {
      this.isProcessing = false;
      if (this.pendingJobs.length) {
        void this.processQueue();
      }
    }
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async cleanupStaleToms(): Promise<void> {
    if (this.isCleaningStaleToms) return;
    this.isCleaningStaleToms = true;

    try {
      const cutoff = new Date(Date.now() - TOM_PROCESSING_TIMEOUT_MS);
      const staleToms = await this.tomManagerService.deleteStaleToms(cutoff);
      for (const tom of staleToms) {
        const queuedIndex = this.pendingJobs.findIndex(
          (job) => job.tomId === tom.id,
        );
        if (queuedIndex !== -1) this.pendingJobs.splice(queuedIndex, 1);

        this.jobsProcessing.runInJob(tom.userId, tom.jobId, () =>
          this.jobsProcessing.dispatchEvent({
            type: 'error',
            stage: 'failed',
            message: 'Tom processing timed out and the Tom was removed.',
          }),
        );
      }

      if (staleToms.length) {
        this.logger.warn(
          `Removed ${staleToms.length} stale Tom processing record(s).`,
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to clean up stale Toms: ${message}`);
    } finally {
      this.isCleaningStaleToms = false;
    }
  }
}
