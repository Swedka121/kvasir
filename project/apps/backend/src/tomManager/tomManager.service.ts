import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { randomUUID } from 'node:crypto';
import { Icons } from '@org/types';
import { ImageManagerService } from '../imageManager/imageManager.service';
import { RuneImageSch } from '../entities/runeImage';
import { Rune, RuneSch } from '../entities/rune';
import { RuneTextSch } from '../entities/runeText';
import {
  RuneTestQuestion,
  RuneTestQuestionSch,
} from '../entities/runeTestQuestion';
import { RuneTest, RuneTestSch } from '../entities/runeTest';
import { Tom, TomSch } from '../entities/tom';
import { JobSch, JobStatus } from '../entities/job';
import { PdfParseService } from '../pdfParser/pdfParser.service';

const MAX_PDF_SIZE = 20 * 1024 * 1024;

type RuneTestWithQuestions = RuneTest & {
  questions: RuneTestQuestion[];
};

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

  async getTom(userId: string, tomId: string) {
    const tom = await this.entityManager.findOne(TomSch, { id: tomId, userId });
    if (!tom) {
      throw new NotFoundException('Tom not found.');
    }

    return tom;
  }

  async getRunesForTom(userId: string, tomId: string): Promise<Rune[]> {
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
      Array<{ id: string; url: string; summary: string }>
    >();

    for (const image of runeImages) {
      const runeImagesForRune = imagesByRuneId.get(image.runeId) ?? [];
      runeImagesForRune.push({
        id: image.id,
        url: await this.imageManager.getSignedUrl(image.imageLink),
        summary: image.summary,
      });
      imagesByRuneId.set(image.runeId, runeImagesForRune);
    }

    const runeTests = await this.entityManager.find(
      RuneTestSch,
      { runeId: { $in: runeIds } },
      { orderBy: { createdAt: 'DESC' } },
    );
    const questions = runeTests.length
      ? await this.entityManager.find(
          RuneTestQuestionSch,
          { runeTestId: { $in: runeTests.map((test) => test.id) } },
          { orderBy: { createdAt: 'ASC' } },
        )
      : [];
    const questionsByTestId = new Map<string, typeof questions>();
    for (const question of questions) {
      const testQuestions = questionsByTestId.get(question.runeTestId) ?? [];
      testQuestions.push(question);
      questionsByTestId.set(question.runeTestId, testQuestions);
    }

    const testsByRuneId = new Map<string, RuneTestWithQuestions[]>();
    for (const test of runeTests) {
      const runeTestsForRune = testsByRuneId.get(test.runeId) ?? [];
      runeTestsForRune.push({
        id: test.id,
        title: test.title,
        errorMessage: test.errorMessage,
        createdAt: test.createdAt,
        updatedAt: test.updatedAt,
        runeId: test.runeId,
        jobId: test.jobId,
        questions: questionsByTestId.get(test.id) ?? [],
      });
      testsByRuneId.set(test.runeId, runeTestsForRune);
    }

    return runes.map((rune) => ({
      ...rune,
      images: imagesByRuneId.get(rune.id) ?? [],
      tests: testsByRuneId.get(rune.id) ?? [],
    }));
  }

  async createPendingTom(userId: string, originalName: string, jobId: string) {
    const fileName = originalName
      .replace(/^.*[\\/]/, '')
      .replace(/\.pdf$/i, '')
      .trim()
      .slice(0, 255);
    const now = new Date();
    const tom = this.entityManager.create(TomSch, {
      id: randomUUID(),
      name: fileName || 'Processing PDF',
      icon: Icons.FileText,
      finished: false,
      createdAt: now,
      updatedAt: now,
      userId,
      jobId,
    });

    await this.entityManager.persist(tom);
    await this.entityManager.flush();
    return tom as unknown as Tom;
  }

  async deleteTom(userId: string, tomId: string) {
    await this.entityManager.nativeDelete(TomSch, { id: tomId, userId });
  }

  async deleteStaleToms(
    cutoff: Date,
  ): Promise<Array<{ id: string; userId: string; jobId: string }>> {
    const fork = this.entityManager.fork();

    try {
      const staleJobs = await fork.find(
        JobSch,
        {
          $or: [
            {
              status: JobStatus.Pending,
              createdAt: { $lt: cutoff },
            },
            {
              status: JobStatus.Processing,
              updatedAt: { $lt: cutoff },
            },
          ],
        },
        { fields: ['id'] },
      );
      if (!staleJobs.length) return [];

      const staleToms = await fork.find(
        TomSch,
        { jobId: { $in: staleJobs.map((job) => job.id) } },
        { fields: ['id', 'userId', 'jobId'] },
      );
      const deletedToms: Array<{ id: string; userId: string; jobId: string }> =
        [];

      for (const tom of staleToms) {
        if (!tom.jobId) continue;
        const deleted = await fork.nativeDelete(TomSch, {
          id: tom.id,
          userId: tom.userId,
          jobId: tom.jobId,
        });
        if (deleted) {
          deletedToms.push({
            id: tom.id,
            userId: tom.userId,
            jobId: tom.jobId,
          });
        }
      }

      return deletedToms;
    } finally {
      fork.clear();
    }
  }

  async createTomFromPdf(
    userId: string,
    tomId: string,
    pdf: TomPdfUpload | undefined,
  ) {
    this.validatePdfUpload(pdf);

    const parsedPdf = await this.pdfParser.parsePdf(pdf.buffer);
    if (!parsedPdf.themes.length) {
      throw new BadRequestException(
        'No themes could be extracted from the uploaded PDF.',
      );
    }
    const name = parsedPdf.name;
    const icon = parsedPdf.icon;

    const now = new Date();

    try {
      await this.entityManager.transactional(async (transaction) => {
        const tom = await transaction.findOne(TomSch, { id: tomId, userId });
        if (!tom) {
          throw new NotFoundException('Pending Tom not found.');
        }
        transaction.assign(tom, {
          name,
          icon,
          updatedAt: now,
        });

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
                summary: image.summary,
                embedding: image.embedding,
                runeId,
              }),
            ),
          );
        }

        transaction.persist(tom);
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
      icon,
      finished: false,
      createdAt: now,
      updatedAt: now,
      runesCreated: parsedPdf.themes.length,
    };
  }

  validatePdfUpload(
    pdf: TomPdfUpload | undefined,
  ): asserts pdf is TomPdfUpload {
    if (!pdf || !Buffer.isBuffer(pdf.buffer) || pdf.buffer.length === 0) {
      throw new BadRequestException('A non-empty PDF file is required.');
    }
    if (pdf.buffer.length > MAX_PDF_SIZE) {
      throw new BadRequestException('PDF files must be 20 MB or smaller.');
    }
    if (!pdf.buffer.subarray(0, 1024).includes(Buffer.from('%PDF-'))) {
      throw new BadRequestException('The uploaded file is not a valid PDF.');
    }
  }
}
