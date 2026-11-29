import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import { pipeline } from '@huggingface/transformers';
import { EMBEDDING_PIPELINE, PdfParseService } from './pdfParser.service';
import { ImageManagerModule } from '../imageManager/imageManager.module';

@Module({
  imports: [
    MikroOrmModule.forFeature({ entities: [] }),
    ImageManagerModule,
  ],
  providers: [
    PdfParseService,
    {
      provide: EMBEDDING_PIPELINE,
      useFactory: async () =>
        pipeline('feature-extraction', 'onnx-community/embeddinggemma-2-ONNX'),
    },
  ],
  exports: [PdfParseService],
})
export class PdfParseModule {}
