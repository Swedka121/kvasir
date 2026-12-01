import { Global, Module } from '@nestjs/common';
import { TaskQueueService } from './taskQueue.service';

@Global()
@Module({
  providers: [TaskQueueService],
  exports: [TaskQueueService],
})
export class TaskQueueModule {}
