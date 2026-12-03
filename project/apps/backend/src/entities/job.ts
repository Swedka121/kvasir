import { defineEntity, p, type InferEntity } from '@mikro-orm/core';
import { User } from './auth/user';

export enum JobStatus {
  Pending = 'pending',
  Processing = 'processing',
  Completed = 'completed',
  Failed = 'failed',
}

export const JobSch = defineEntity({
  name: 'Job',
  tableName: 'job',
  properties: {
    id: p.type('uuid').primary().defaultRaw('gen_random_uuid()'),
    status: p.enum(JobStatus).default(JobStatus.Pending),
    errorMessage: p.text().nullable(),
    processingStage: p.string().nullable(),
    processingCurrent: p.integer().nullable(),
    processingTotal: p.integer().nullable(),
    processingMessage: p.text().nullable(),
    userId: p.manyToOne(User).mapToPk().deleteRule('cascade').index(),
    createdAt: p.datetime(),
    updatedAt: p.datetime(),
  },
});

export type Job = InferEntity<typeof JobSch>;
