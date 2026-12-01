import { Inject, Injectable } from '@nestjs/common';
import type { FeatureExtractionPipeline } from '@huggingface/transformers';
import {
  embedTextChunks,
  type EmbeddedTextChunk,
} from './textChunker.js';

export const EMBEDDING_PIPELINE = Symbol('EMBEDDING_PIPELINE');

@Injectable()
export class EmbeddingService {
  constructor(
    @Inject(EMBEDDING_PIPELINE)
    private readonly transformerPipeline: FeatureExtractionPipeline,
  ) {}

  async createEmbedding(title: string, text: string): Promise<number[]> {
    const output = await this.transformerPipeline(
      `title: ${title} | text: ${text}`,
      { pooling: 'mean', normalize: true },
    );
    return Array.from(output.data);
  }

  embedTextChunks(title: string, text: string): Promise<EmbeddedTextChunk[]> {
    return embedTextChunks(text, (chunk) =>
      this.createEmbedding(title, chunk),
    );
  }

  getMeanEmbedding(chunks: EmbeddedTextChunk[]): number[] {
    const firstChunk = chunks[0];
    if (!firstChunk?.embedding.length) return [];

    const embedding = new Array<number>(firstChunk.embedding.length).fill(0);
    for (const chunk of chunks) {
      if (chunk.embedding.length !== embedding.length) {
        throw new Error('Theme embeddings have inconsistent dimensions.');
      }

      for (let index = 0; index < embedding.length; index += 1) {
        embedding[index] =
          (embedding[index] ?? 0) + (chunk.embedding[index] ?? 0);
      }
    }

    return embedding.map((value) => value / chunks.length);
  }
}
