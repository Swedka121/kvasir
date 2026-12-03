import { defineEntity, p, type InferEntity } from '@mikro-orm/core';
import { RuneSch } from './rune';
import { JobSch } from './job';

export const RuneTestSch = defineEntity({
  name: 'RuneTest',
  tableName: 'rune_test',
  properties: {
    id: p.type('uuid').primary().defaultRaw('gen_random_uuid()'),
    title: p.string(),
    errorMessage: p.text().nullable(),
    createdAt: p.datetime(),
    updatedAt: p.datetime(),
    runeId: p.manyToOne(RuneSch).mapToPk().deleteRule('cascade').index(),
    jobId: p.oneToOne(JobSch).mapToPk().nullable().deleteRule('set null'),
  },
});

export type RuneTest = InferEntity<typeof RuneTestSch>;
