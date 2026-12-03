import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import { ImageManagerModule } from '../imageManager/imageManager.module';
import { RuneImageSch } from '../entities/runeImage';
import { RuneSch } from '../entities/rune';
import { RuneTextSch } from '../entities/runeText';
import { RuneTestSch } from '../entities/runeTest';
import { RuneTestQuestionSch } from '../entities/runeTestQuestion';
import { TomSch } from '../entities/tom';
import { JobSch } from '../entities/job';
import { JobsProcessingModule } from '../jobsProgressing/jobsProcessing.module';
import { PdfParseModule } from '../pdfParser/pdfParser.module';
import { TomManagerController } from './tomManager.controller';
import { TomManagerService } from './tomManager.service';
import { TomProcessingQueueService } from './tomProcessingQueue.service';

@Module({
  imports: [
    MikroOrmModule.forFeature({
      entities: [
        TomSch,
        RuneSch,
        RuneTextSch,
        RuneImageSch,
        RuneTestSch,
        RuneTestQuestionSch,
        JobSch,
      ],
    }),
    PdfParseModule,
    ImageManagerModule,
    JobsProcessingModule,
  ],
  controllers: [TomManagerController],
  providers: [TomManagerService, TomProcessingQueueService],
})
export class TomManagerModule {}
