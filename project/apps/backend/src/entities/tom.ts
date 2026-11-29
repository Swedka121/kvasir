import { defineEntity, p, type InferEntity } from '@mikro-orm/core';
import { User } from './auth/user';

export const TomSch = defineEntity({
  name: 'Tom',
  tableName: 'tom',
  properties: {
    id: p.type('uuid').primary().defaultRaw('gen_random_uuid()'),
    name: p.string(),
    icon: p.string(),
    finished: p.boolean(),
    createdAt: p.datetime(),
    updatedAt: p.datetime(),
    userId: p.manyToOne(User).mapToPk().deleteRule('cascade').index(),
  },
});

export type Tom = InferEntity<typeof TomSch>;
