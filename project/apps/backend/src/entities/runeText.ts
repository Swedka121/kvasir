import { defineEntity, p, type InferEntity } from '@mikro-orm/core';
import {
  EMBEDDING_DIMENSIONS,
  EmbeddingVectorType,
} from './embeddingVector';
import { RuneSch } from './rune';

export const RuneTextSch = defineEntity({
  name: 'RuneText',
  tableName: 'rune_text',
  properties: {
    id: p.type('uuid').primary().defaultRaw('gen_random_uuid()'),
    text: p.text(),
    embedding: p
      .type(EmbeddingVectorType)
      .columnType(`vector(${EMBEDDING_DIMENSIONS})`),
    runeId: p
      .manyToOne(RuneSch)
      .mapToPk()
      .joinColumn('rune_id')
      .deleteRule('cascade')
      .index(),
  },
});

export type RuneText = InferEntity<typeof RuneTextSch>;
