const TEXT_CHUNK_SIZE = 500;
const TEXT_CHUNK_OVERLAP = 50;

export interface TextChunk {
  chunk: string;
  contentStart: number;
  contentEnd: number;
}

export interface EmbeddedTextChunk extends TextChunk {
  embedding: number[];
}

export function splitTextIntoChunks(text: string): TextChunk[] {
  if (!/\S/u.test(text)) {
    return [];
  }

  const sentenceEndings: number[] = [];
  const sentenceBoundaryPattern = /[.!?]["'”’)]*(?=\s+(?:["'“‘]*\p{Lu}))|\n+/gu;
  for (const match of text.matchAll(sentenceBoundaryPattern)) {
    sentenceEndings.push((match.index ?? 0) + match[0].length);
  }

  const chunks: TextChunk[] = [];
  let start = 0;
  let firstBoundaryIndex = 0;

  while (start < text.length) {
    const maxEnd = Math.min(start + TEXT_CHUNK_SIZE, text.length);
    while (
      firstBoundaryIndex < sentenceEndings.length &&
      sentenceEndings[firstBoundaryIndex] <= start
    ) {
      firstBoundaryIndex += 1;
    }

    let boundaryIndex = firstBoundaryIndex;
    while (
      boundaryIndex < sentenceEndings.length &&
      sentenceEndings[boundaryIndex] <= maxEnd
    ) {
      boundaryIndex += 1;
    }

    const sentenceEnd =
      boundaryIndex > firstBoundaryIndex
        ? sentenceEndings[boundaryIndex - 1]
        : undefined;
    let end =
      sentenceEnd !== undefined && sentenceEnd - start >= TEXT_CHUNK_SIZE / 2
        ? sentenceEnd
        : maxEnd;

    if (end === maxEnd && maxEnd < text.length) {
      for (let index = maxEnd; index > start; index -= 1) {
        if (
          index - 1 - start >= TEXT_CHUNK_SIZE / 2 &&
          /\s/u.test(text[index - 1])
        ) {
          end = index - 1;
          break;
        }
      }
    }

    const chunk = text.slice(start, end);
    if (/\S/u.test(chunk)) {
      const contentStart =
        start > 0 ? Math.min(TEXT_CHUNK_OVERLAP, chunk.length) : 0;
      const contentEnd =
        end < text.length
          ? Math.max(contentStart, chunk.length - TEXT_CHUNK_OVERLAP)
          : chunk.length;

      chunks.push({
        chunk,
        contentStart,
        contentEnd,
      });
    }

    if (end >= text.length) {
      break;
    }

    start = Math.max(start + 1, end - TEXT_CHUNK_OVERLAP);
  }

  return chunks;
}

export async function embedTextChunks(
  text: string,
  createEmbedding: (chunk: string) => Promise<number[]>,
): Promise<EmbeddedTextChunk[]> {
  const embeddedChunks: EmbeddedTextChunk[] = [];
  for (const textChunk of splitTextIntoChunks(text)) {
    embeddedChunks.push({
      ...textChunk,
      embedding: await createEmbedding(textChunk.chunk),
    });
  }
  return embeddedChunks;
}
