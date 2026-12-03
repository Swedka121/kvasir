import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { PdfParseService } from './pdfParser.service';
import { ThemeMergerService } from './themeMerger.service';
import { ImageManagerModule } from '../imageManager/imageManager.module';
import { JobsProcessingModule } from '../jobsProgressing/jobsProcessing.module';

@Module({
  imports: [
    MikroOrmModule.forFeature({ entities: [] }),
    ImageManagerModule,
    AiModule,
    JobsProcessingModule,
  ],
  providers: [PdfParseService, ThemeMergerService],
  exports: [PdfParseService],
})
export class PdfParseModule {}
