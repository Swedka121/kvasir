import { Injectable, Logger } from '@nestjs/common';
import type { EmbeddedTextChunk } from '../ai/textChunker.js';

export type ThemeMergeCandidate = {
  title: string;
  body: string;
  imageIds: string[];
  chunks: EmbeddedTextChunk[];
  embedding: number[];
};

export type MergedTheme = Omit<ThemeMergeCandidate, 'embedding'>;

const SIMILARITY_THRESHOLD = 0.88;

function cosineSimilarity(left: number[], right: number[]): number {
  if (!left.length || left.length !== right.length) return -1;

  let dotProduct = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;
  for (let index = 0; index < left.length; index += 1) {
    const leftValue = left[index];
    const rightValue = right[index];
    if (
      leftValue === undefined ||
      rightValue === undefined ||
      !Number.isFinite(leftValue) ||
      !Number.isFinite(rightValue)
    ) {
      return -1;
    }

    dotProduct += leftValue * rightValue;
    leftMagnitude += leftValue * leftValue;
    rightMagnitude += rightValue * rightValue;
  }

  const magnitudeProduct = Math.sqrt(leftMagnitude * rightMagnitude);
  return magnitudeProduct > 0 ? dotProduct / magnitudeProduct : -1;
}

@Injectable()
export class ThemeMergerService {
  private readonly logger = new Logger(ThemeMergerService.name);

  mergeSimilarThemes(themes: ThemeMergeCandidate[]): MergedTheme[] {
    const clusters: ThemeMergeCandidate[][] = [];

    for (const theme of themes) {
      let bestCluster: ThemeMergeCandidate[] | undefined;
      let bestSimilarity = SIMILARITY_THRESHOLD;

      for (const cluster of clusters) {
        const minimumSimilarity = Math.min(
          ...cluster.map((member) =>
            cosineSimilarity(theme.embedding, member.embedding),
          ),
        );
        if (minimumSimilarity > bestSimilarity) {
          bestCluster = cluster;
          bestSimilarity = minimumSimilarity;
        }
      }

      if (bestCluster) {
        bestCluster.push(theme);
      } else {
        clusters.push([theme]);
      }
    }

    const mergedCount = themes.length - clusters.length;
    this.logger.log(
      `Grouped extracted themes (input=${themes.length}, output=${clusters.length}, merged=${mergedCount}, similarityThreshold=${SIMILARITY_THRESHOLD}).`,
    );

    return clusters.map((cluster) => {
      const firstTheme = cluster[0];
      if (!firstTheme) {
        throw new Error('Cannot merge an empty theme cluster.');
      }

      const uniqueBodies = new Map<string, string>();
      for (const theme of cluster) {
        const body = theme.body.trim();
        const normalizedBody = body.toLowerCase();
        if (!uniqueBodies.has(normalizedBody)) {
          uniqueBodies.set(normalizedBody, body);
        }
      }

      return {
        title: firstTheme.title,
        body: [...uniqueBodies.values()].join('\n\n'),
        imageIds: [...new Set(cluster.flatMap((theme) => theme.imageIds))],
        chunks: cluster.flatMap((theme) => theme.chunks),
      };
    });
  }
}
