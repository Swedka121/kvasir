import { defineEntity, p, type InferEntity } from '@mikro-orm/core';
import { RuneSch } from './rune';

export enum RuneTestStatus {
  Pending = 'pending',
  Processing = 'processing',
  Completed = 'completed',
  Failed = 'failed',
}

export const RuneTestSch = defineEntity({
  name: 'RuneTest',
  tableName: 'rune_test',
  properties: {
    id: p.type('uuid').primary().defaultRaw('gen_random_uuid()'),
    title: p.string(),
    status: p.enum(RuneTestStatus).default(RuneTestStatus.Pending),
    errorMessage: p.text().nullable(),
    processingStage: p.string().nullable(),
    processingCurrent: p.integer().nullable(),
    processingTotal: p.integer().nullable(),
    processingMessage: p.text().nullable(),
    createdAt: p.datetime(),
    updatedAt: p.datetime(),
    runeId: p.manyToOne(RuneSch).mapToPk().deleteRule('cascade').index(),
  },
});

export type RuneTest = InferEntity<typeof RuneTestSch>;
