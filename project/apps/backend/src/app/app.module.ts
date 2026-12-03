import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ScheduleModule } from '@nestjs/schedule';
import { mikroOrmConfig } from '../mikro-orm.config';
import { AuthWrapperModule } from '../auth/auth.module';
import { TaskQueueModule } from '../taskQueue/taskQueue.module';
import { RuneQuestionsModule } from '../runeQuestions/runeQuestions.module';
import { TomManagerModule } from '../tomManager/tomManager.module';
import { ChatModule } from '../chat/chat.module';

@Module({
  imports: [
    MikroOrmModule.forRoot(mikroOrmConfig),
    AuthWrapperModule.register(),
    ScheduleModule.forRoot(),
    TaskQueueModule,
    TomManagerModule,
    RuneQuestionsModule,
    ChatModule,
  ],
})
export class AppModule {}
