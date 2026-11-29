import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import { ImageManagerModule } from '../imageManager/imageManager.module';
import { RuneImageSch } from '../entities/runeImage';
import { RuneSch } from '../entities/rune';
import { RuneTextSch } from '../entities/runeText';
import { TomSch } from '../entities/tom';
import { PdfParseModule } from '../pdfParser/pdfParser.module';
import { TomManagerController } from './tomManager.controller';
import { TomManagerService } from './tomManager.service';

@Module({
  imports: [
    MikroOrmModule.forFeature({
      entities: [TomSch, RuneSch, RuneTextSch, RuneImageSch],
    }),
    PdfParseModule,
    ImageManagerModule,
  ],
  controllers: [TomManagerController],
  providers: [TomManagerService],
})
export class TomManagerModule {}
