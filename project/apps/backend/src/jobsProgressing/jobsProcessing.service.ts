import { AsyncLocalStorage } from 'node:async_hooks';
import { EntityManager } from '@mikro-orm/core';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { JobSch, JobStatus } from '../entities/job';
import type { JobDetails } from '../lib/jobProcessing.types';
import { JobsProcessingGateway } from './jobsProcessing.gateway';

type JobEventBase = {
  stage: string;
  message: string;
  current?: number;
  total?: number;
};

export type JobEvents =
  | (JobEventBase & { type: 'queued' })
  | (JobEventBase & { type: 'process' })
  | (JobEventBase & { type: 'complete' })
  | (JobEventBase & { type: 'error' });

@Injectable()
export class JobsProcessingService {
  private readonly logger = new Logger(JobsProcessingService.name);
  private readonly pendingEvents = new Map<string, Promise<void>>();
  private readonly storage = new AsyncLocalStorage<{
    jobId: string;
    userId: string;
  }>();

  constructor(
    private readonly entityManager: EntityManager,
    private readonly websocket: JobsProcessingGateway,
  ) {}

  async createJob(userId: string): Promise<string> {
    const entityManager = this.entityManager.fork();
    try {
      const now = new Date();
      const job = entityManager.create(JobSch, {
        id: randomUUID(),
        status: JobStatus.Pending,
        errorMessage: null,
        processingStage: 'queued',
        processingCurrent: 0,
        processingTotal: 0,
        processingMessage: 'Waiting for processing to start.',
        userId,
        createdAt: now,
        updatedAt: now,
      });
      entityManager.persist(job);
      await entityManager.flush();
      return job.id;
    } finally {
      entityManager.clear();
    }
  }

  runInJob<T>(userId: string, jobId: string, operation: () => T): T {
    return this.storage.run({ userId, jobId }, operation);
  }

  async getJobForUser(userId: string, jobId: string): Promise<JobDetails> {
    const job = await this.entityManager.findOne(JobSch, { id: jobId, userId });
    if (!job) {
      throw new NotFoundException('Job not found.');
    }

    return {
      jobId: job.id,
      status: job.status,
      stage: job.processingStage ?? 'queued',
      message: job.processingMessage ?? '',
      errorMessage: job.errorMessage ?? null,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      ...(job.processingCurrent === null
        ? {}
        : { current: job.processingCurrent }),
      ...(job.processingTotal === null ? {} : { total: job.processingTotal }),
    };
  }

  dispatchEvent(event: JobEvents): void {
    const context = this.storage.getStore();
    if (!context) {
      throw new Error('Job event dispatched outside a job context.');
    }

    const { jobId } = context;
    const previous = this.pendingEvents.get(jobId) ?? Promise.resolve();
    const pending = previous
      .catch(() => undefined)
      .then(() => this.persistAndEmit(context, event));

    this.pendingEvents.set(jobId, pending);
    void pending
      .catch((error: unknown) => {
        const message =
          error instanceof Error ? error.message : 'Unknown job event error.';
        this.logger.error(
          `Could not process job event (jobId=${jobId}, type=${event.type}): ${message}`,
        );
      })
      .finally(() => {
        if (this.pendingEvents.get(jobId) === pending) {
          this.pendingEvents.delete(jobId);
        }
      });
  }

  private async persistAndEmit(
    context: { jobId: string; userId: string },
    event: JobEvents,
  ): Promise<void> {
    const { jobId, userId } = context;
    const entityManager = this.entityManager.fork();
    try {
      const status =
        event.type === 'queued'
          ? JobStatus.Pending
          : event.type === 'process'
            ? JobStatus.Processing
            : event.type === 'complete'
              ? JobStatus.Completed
              : JobStatus.Failed;
      const updated = await entityManager.nativeUpdate(
        JobSch,
        { id: jobId },
        {
          status,
          errorMessage:
            event.type === 'error' ? event.message.slice(0, 1000) : null,
          processingStage: event.stage,
          processingCurrent: event.current ?? null,
          processingTotal: event.total ?? null,
          processingMessage: event.message.slice(0, 1000),
          updatedAt: new Date(),
        },
      );
      if (!updated) {
        throw new Error('Job was not found.');
      }

      this.websocket.emitToUser(userId, {
        jobId,
        status,
        stage: event.stage,
        message: event.message,
        ...(event.current === undefined ? {} : { current: event.current }),
        ...(event.total === undefined ? {} : { total: event.total }),
      });
    } finally {
      entityManager.clear();
    }
  }
}
