import { Type } from '@mikro-orm/core';

export const EMBEDDING_DIMENSIONS = 768;

export class EmbeddingVectorType extends Type<number[], string> {
  override convertToDatabaseValue(value: number[]): string {
    this.validate(value);
    return `[${value.join(',')}]`;
  }

  override convertToJSValue(value: string): number[] {
    let parsedValue: unknown;
    try {
      parsedValue = JSON.parse(value);
    } catch (error) {
      throw new Error('Database returned an invalid vector embedding.', {
        cause: error,
      });
    }

    return this.validate(parsedValue);
  }

  override compareAsType(): string {
    return 'array';
  }

  private validate(value: unknown): number[] {
    if (
      !Array.isArray(value) ||
      value.length !== EMBEDDING_DIMENSIONS ||
      !value.every(
        (component) =>
          typeof component === 'number' && Number.isFinite(component),
      )
    ) {
      throw new Error(
        `Embeddings must contain ${EMBEDDING_DIMENSIONS} finite numbers.`,
      );
    }

    return value;
  }
}
