import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import { JobSch } from '../entities/job';
import { JobsProcessingService } from './jobsProcessing.service';
import { JobsProcessingGateway } from './jobsProcessing.gateway';
import { JobsProcessingController } from './jobsProcessing.controller';

@Module({
  imports: [MikroOrmModule.forFeature({ entities: [JobSch] })],
  providers: [JobsProcessingService, JobsProcessingGateway],
  controllers: [JobsProcessingController],
  exports: [JobsProcessingService],
})
export class JobsProcessingModule {}
