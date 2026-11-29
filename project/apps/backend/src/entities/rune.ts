import { defineEntity, p, type InferEntity } from '@mikro-orm/core';
import { TomSch } from './tom';

export const RuneSch = defineEntity({
  name: 'Rune',
  tableName: 'rune',
  properties: {
    id: p.type('uuid').primary().defaultRaw('gen_random_uuid()'),
    title: p.string(),
    body: p.text(),
    open: p.boolean(),
    createdAt: p.datetime(),
    updatedAt: p.datetime(),
    tomId: p.manyToOne(TomSch).mapToPk().deleteRule('cascade').index(),
  },
});

export type Rune = InferEntity<typeof RuneSch>;
