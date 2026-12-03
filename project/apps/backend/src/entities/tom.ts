import { defineEntity, p, type InferEntity } from '@mikro-orm/core';
import { Icons } from '@org/types';
import { User } from './auth/user';
import { JobSch } from './job';

export const TomSch = defineEntity({
  name: 'Tom',
  tableName: 'tom',
  properties: {
    id: p.type('uuid').primary().defaultRaw('gen_random_uuid()'),
    name: p.string(),
    icon: p.enum(Icons),
    finished: p.boolean(),
    createdAt: p.datetime(),
    updatedAt: p.datetime(),
    userId: p.manyToOne(User).mapToPk().deleteRule('cascade').index(),
    jobId: p.oneToOne(JobSch).mapToPk().nullable().deleteRule('set null'),
  },
});

export type Tom = InferEntity<typeof TomSch>;
