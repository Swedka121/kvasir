import type { EntityManager } from '@mikro-orm/core';
import { NotFoundException } from '@nestjs/common';
import { JobSch, JobStatus } from '../entities/job';
import { JobsProcessingService } from './jobsProcessing.service';

describe('JobsProcessingService', () => {
  it('dispatches progress without waiting for persistence and uses job context', async () => {
    let resolveUpdate!: (updated: number) => void;
    const updatePromise = new Promise<number>((resolve) => {
      resolveUpdate = resolve;
    });
    const forkedEntityManager = {
      nativeUpdate: vi.fn().mockReturnValue(updatePromise),
      clear: vi.fn(),
    };
    const entityManager = {
      fork: vi.fn(() => forkedEntityManager),
    } as unknown as EntityManager;
    const websocket = { emitToUser: vi.fn() };
    const service = new JobsProcessingService(entityManager, websocket);

    const result = service.runInJob('user-1', 'job-1', () =>
      service.dispatchEvent({
        type: 'process',
        stage: 'embedding_images',
        current: 1,
        total: 3,
        message: 'Embedding image.',
      }),
    );

    expect(result).toBeUndefined();
    await vi.waitFor(() =>
      expect(forkedEntityManager.nativeUpdate).toHaveBeenCalledWith(
        JobSch,
        { id: 'job-1' },
        expect.objectContaining({ status: JobStatus.Processing }),
      ),
    );
    expect(websocket.emitToUser).not.toHaveBeenCalled();

    resolveUpdate(1);
    await vi.waitFor(() =>
      expect(websocket.emitToUser).toHaveBeenCalledWith('user-1', {
        jobId: 'job-1',
        status: JobStatus.Processing,
        stage: 'embedding_images',
        current: 1,
        total: 3,
        message: 'Embedding image.',
      }),
    );
  });

  it('only reads jobs belonging to the requesting user', async () => {
    const entityManager = {
      findOne: vi.fn().mockResolvedValue(null),
    } as unknown as EntityManager;
    const service = new JobsProcessingService(
      entityManager,
      { emitToUser: vi.fn() },
    );

    await expect(
      service.getJobForUser('user-1', 'job-1'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(entityManager.findOne).toHaveBeenCalledWith(JobSch, {
      id: 'job-1',
      userId: 'user-1',
    });
  });
});
