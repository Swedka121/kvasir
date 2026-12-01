import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { RuneImageSch } from '../entities/runeImage';
import { RuneSch } from '../entities/rune';
import { RuneTestQuestionSch } from '../entities/runeTestQuestion';
import { RuneTestSch } from '../entities/runeTest';
import { TomSch } from '../entities/tom';
import { TaskQueueModule } from '../taskQueue/taskQueue.module';
import { TomProcessingModule } from '../tomManager/tomProcessing.module';
import { QuestionsGeneratorService } from './questionsGenerator.service';
import { RuneQuestionsController } from './runeQuestions.controller';

@Module({
  imports: [
    MikroOrmModule.forFeature({
      entities: [
        RuneSch,
        RuneImageSch,
        RuneTestSch,
        RuneTestQuestionSch,
        TomSch,
      ],
    }),
    AiModule,
    TaskQueueModule,
    TomProcessingModule,
  ],
  controllers: [RuneQuestionsController],
  providers: [QuestionsGeneratorService],
  exports: [QuestionsGeneratorService],
})
export class RuneQuestionsModule {}
