import { Module } from '@nestjs/common';
import { pipeline } from '@huggingface/transformers';
import {
  EMBEDDING_PIPELINE,
  EmbeddingService,
} from './embedding.service';
import { GenAiService } from './genAi.service';

@Module({
  providers: [
    GenAiService,
    EmbeddingService,
    {
      provide: EMBEDDING_PIPELINE,
      useFactory: async () =>
        pipeline('feature-extraction', 'onnx-community/embeddinggemma-2-ONNX'),
    },
  ],
  exports: [GenAiService, EmbeddingService],
})
export class AiModule {}
