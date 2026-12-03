import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { JobsProcessingService } from './jobsProcessing.service';

@Controller('jobs')
export class JobsProcessingController {
  constructor(private readonly jobsProcessing: JobsProcessingService) {}

  @Get(':jobId')
  getJob(
    @Session() session: UserSession,
    @Param('jobId', ParseUUIDPipe) jobId: string,
  ) {
    return this.jobsProcessing.getJobForUser(session.user.id, jobId);
  }
}
