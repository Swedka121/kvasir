import { defineEntity, p, type InferEntity } from '@mikro-orm/core';
import {
  EMBEDDING_DIMENSIONS,
  EmbeddingVectorType,
} from './embeddingVector';
import { RuneSch } from './rune';

export const RuneImageSch = defineEntity({
  name: 'RuneImage',
  tableName: 'rune_image',
  properties: {
    id: p.type('uuid').primary().defaultRaw('gen_random_uuid()'),
    imageLink: p.text().fieldName('image_link'),
    summary: p.text().default(''),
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

export type RuneImage = InferEntity<typeof RuneImageSch>;
