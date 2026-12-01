import { defineEntity, p, type InferEntity } from '@mikro-orm/core';
import { Icons } from '@org/types';
import { TomProcessingState } from '../lib/tomProcessing.types';
import { User } from './auth/user';

export const TomSch = defineEntity({
  name: 'Tom',
  tableName: 'tom',
  properties: {
    id: p.type('uuid').primary().defaultRaw('gen_random_uuid()'),
    name: p.string(),
    icon: p.enum(Icons),
    finished: p.boolean(),
    processingStatus: p
      .enum(TomProcessingState)
      .default(TomProcessingState.Pending),
    processingStage: p.string().nullable(),
    processingCurrent: p.integer().nullable(),
    processingTotal: p.integer().nullable(),
    processingMessage: p.text().nullable(),
    createdAt: p.datetime(),
    updatedAt: p.datetime(),
    userId: p.manyToOne(User).mapToPk().deleteRule('cascade').index(),
  },
});

export type Tom = InferEntity<typeof TomSch>;
