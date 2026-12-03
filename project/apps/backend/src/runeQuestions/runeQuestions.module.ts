import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { RuneImageSch } from '../entities/runeImage';
import { RuneSch } from '../entities/rune';
import { RuneTestQuestionSch } from '../entities/runeTestQuestion';
import { RuneTestSch } from '../entities/runeTest';
import { TomSch } from '../entities/tom';
import { JobSch } from '../entities/job';
import { JobsProcessingModule } from '../jobsProgressing/jobsProcessing.module';
import { TaskQueueModule } from '../taskQueue/taskQueue.module';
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
        JobSch,
      ],
    }),
    AiModule,
    TaskQueueModule,
    JobsProcessingModule,
  ],
  controllers: [RuneQuestionsController],
  providers: [QuestionsGeneratorService],
  exports: [QuestionsGeneratorService],
})
export class RuneQuestionsModule {}
