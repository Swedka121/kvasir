import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { randomUUID } from 'node:crypto';
import { basename } from 'node:path';
import { ImageManagerService } from '../imageManager/imageManager.service';
import { RuneImageSch } from '../entities/runeImage';
import { Rune, RuneSch } from '../entities/rune';
import { RuneTextSch } from '../entities/runeText';
import { TomSch } from '../entities/tom';
import { PdfParseService } from '../pdfParser/pdfParser.service';

const MAX_PDF_SIZE = 20 * 1024 * 1024;
const UUID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu;

export type TomPdfUpload = {
  originalname: string;
  buffer: Buffer;
};

@Injectable()
export class TomManagerService {
  constructor(
    private readonly entityManager: EntityManager,
    private readonly pdfParser: PdfParseService,
    private readonly imageManager: ImageManagerService,
  ) {}

  getMyToms(userId: string) {
    return this.entityManager.find(
      TomSch,
      { userId },
      { orderBy: { createdAt: 'DESC' } },
    );
  }

  async getRunesForTom(userId: string, tomId: string) {
    if (!UUID_PATTERN.test(tomId)) {
      throw new BadRequestException('Tom ID must be a UUID.');
    }

    const tom = await this.entityManager.findOne(TomSch, { id: tomId, userId });
    if (!tom) {
      throw new NotFoundException('Tom not found.');
    }

    const runes = await this.entityManager.find(
      RuneSch,
      { tomId },
      { orderBy: { createdAt: 'ASC' } },
    );
    if (!runes.length) {
      return [];
    }

    const runeIds = runes.map((rune) => rune.id);
    const runeImages = await this.entityManager.find(RuneImageSch, {
      runeId: { $in: runeIds },
    });
    const imagesByRuneId = new Map<
      string,
      Array<{ id: string; url: string }>
    >();

    for (const image of runeImages) {
      const runeImagesForRune = imagesByRuneId.get(image.runeId) ?? [];
      runeImagesForRune.push({
        id: image.id,
        url: await this.imageManager.getSignedUrl(image.imageLink),
      });
      imagesByRuneId.set(image.runeId, runeImagesForRune);
    }

    return runes.map(
      (rune) =>
        ({
          ...rune,
          images: imagesByRuneId.get(rune.id) ?? [],
        }) as unknown as Rune,
    );
  }

  async createTomFromPdf(
    userId: string,
    icon: string | undefined,
    pdf: TomPdfUpload | undefined,
  ) {
    if (!pdf || !Buffer.isBuffer(pdf.buffer) || pdf.buffer.length === 0) {
      throw new BadRequestException('A non-empty PDF file is required.');
    }
    if (pdf.buffer.length > MAX_PDF_SIZE) {
      throw new BadRequestException('PDF files must be 20 MB or smaller.');
    }
    if (!pdf.buffer.subarray(0, 1024).includes(Buffer.from('%PDF-'))) {
      throw new BadRequestException('The uploaded file is not a valid PDF.');
    }

    const filename = basename(pdf.originalname.replaceAll('\\', '/'));
    const name = filename.replace(/\.pdf$/iu, '').trim();
    if (!name || name.length > 255) {
      throw new BadRequestException(
        'The PDF filename must provide a Tom name of 1 to 255 characters.',
      );
    }

    const normalizedIcon = icon?.trim();
    if (!normalizedIcon || normalizedIcon.length > 255) {
      throw new BadRequestException(
        'The Tom icon must be between 1 and 255 characters.',
      );
    }

    const parsedPdf = await this.pdfParser.parsePdf(pdf.buffer);
    if (!parsedPdf.themes.length) {
      throw new BadRequestException(
        'No themes could be extracted from the uploaded PDF.',
      );
    }

    const tomId = randomUUID();
    const now = new Date();

    try {
      await this.entityManager.transactional(async (transaction) => {
        transaction.persist(
          transaction.create(TomSch, {
            id: tomId,
            name,
            icon: normalizedIcon,
            finished: false,
            createdAt: now,
            updatedAt: now,
            userId,
          }),
        );

        for (const theme of parsedPdf.themes) {
          const runeId = randomUUID();
          transaction.persist(
            transaction.create(RuneSch, {
              id: runeId,
              title: theme.title,
              body: theme.body,
              open: false,
              createdAt: now,
              updatedAt: now,
              tomId,
            }),
          );

          transaction.persist(
            theme.chunks.map((chunk) =>
              transaction.create(RuneTextSch, {
                id: randomUUID(),
                text: chunk.chunk,
                embedding: chunk.embedding,
                runeId,
              }),
            ),
          );
          transaction.persist(
            theme.images.map((image) =>
              transaction.create(RuneImageSch, {
                id: randomUUID(),
                imageLink: image.storageUri,
                embedding: image.embedding,
                runeId,
              }),
            ),
          );
        }

        await transaction.flush();
      });
    } catch (error) {
      const cleanupResults = await Promise.allSettled(
        parsedPdf.images.map((image) =>
          this.imageManager.deleteImage(image.storageUri),
        ),
      );
      const cleanupErrors = cleanupResults.flatMap((result) =>
        result.status === 'rejected' ? [result.reason] : [],
      );
      if (cleanupErrors.length) {
        throw new AggregateError(
          [error, ...cleanupErrors],
          'Tom creation failed and some uploaded PDF images could not be deleted.',
        );
      }
      throw error;
    }

    return {
      id: tomId,
      name,
      icon: normalizedIcon,
      finished: false,
      createdAt: now,
      updatedAt: now,
      runesCreated: parsedPdf.themes.length,
    };
  }
}
