import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import type {
  TomProcessingProgress,
  TomProcessingUpdate,
} from '../lib/tomProcessing.types';
import {
  TomManagerService,
  type TomPdfUpload,
} from './tomManager.service';
import { TomProcessingGateway } from './tomProcessing.gateway';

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
    private readonly gateway: TomProcessingGateway,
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
    let tomId: string;
    try {
      const tom = await this.tomManagerService.createPendingTom(
        userId,
        pdf.originalname,
      );
      tomId = tom.id;
    } catch (error) {
      this.reservedJobCount -= 1;
      throw error;
    }
    this.reservedJobCount -= 1;

    const jobId = tomId;
    this.pendingJobs.push({ id: jobId, userId, tomId, pdf });
    this.emit(userId, {
      jobId,
      tomId,
      status: 'queued',
      stage: 'queued',
      message: `Waiting in queue (position ${this.pendingJobs.length}).`,
    });
    void this.processQueue();
    return { jobId, tomId };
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
          await this.tomManagerService.startTomProcessing(
            job.userId,
            job.tomId,
          );
          this.emit(job.userId, {
            jobId: job.id,
            tomId: job.tomId,
            status: 'processing',
            stage: 'starting',
            message: 'PDF processing started.',
          });
          const tom = await this.tomManagerService.createTomFromPdf(
            job.userId,
            job.tomId,
            job.pdf,
            async (progress) => {
              await this.tomManagerService.updateTomProgress(
                job.userId,
                job.tomId,
                progress,
              );
              this.emitProgress(job.userId, job.id, job.tomId, progress);
            },
          );
          this.emit(job.userId, {
            jobId: job.id,
            tomId: tom.id,
            status: 'completed',
            stage: 'completed',
            message: 'PDF processing completed.',
          });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : 'Unknown error';
          this.logger.error(
            `PDF processing job failed (jobId=${job.id}): ${errorMessage}`,
          );
          try {
            await this.tomManagerService.deleteTom(job.userId, job.tomId);
          } catch (cleanupError) {
            this.logger.error(
              `Failed to delete failed Tom (tomId=${job.tomId}): ${
                cleanupError instanceof Error
                  ? cleanupError.message
                  : 'Unknown error'
              }`,
            );
          }
          this.emit(job.userId, {
            jobId: job.id,
            tomId: job.tomId,
            status: 'failed',
            stage: 'failed',
            message: errorMessage.slice(0, 300),
          });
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

  private emitProgress(
    userId: string,
    jobId: string,
    tomId: string,
    progress: TomProcessingProgress,
  ): void {
    this.emit(userId, {
      jobId,
      tomId,
      status: 'processing',
      ...progress,
    });
  }

  @Cron(CronExpression.EVERY_MINUTE)
  private async cleanupStaleToms(): Promise<void> {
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

        this.emit(tom.userId, {
          jobId: tom.id,
          tomId: tom.id,
          status: 'failed',
          stage: 'failed',
          message: 'Tom processing timed out and the Tom was removed.',
        });
      }

      if (staleToms.length) {
        this.logger.warn(
          `Removed ${staleToms.length} stale Tom processing record(s).`,
        );
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to clean up stale Toms: ${message}`);
    } finally {
      this.isCleaningStaleToms = false;
    }
  }

  private emit(userId: string, update: TomProcessingUpdate): void {
    this.gateway.emitToUser(userId, update);
  }
}
