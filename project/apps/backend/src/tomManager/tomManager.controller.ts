import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  ValidationPipe,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { TomManagerService, type TomPdfUpload } from './tomManager.service';
import { GetRunesForTomDto } from './dto/get-runes-for-tom.dto';
import { TomProcessingQueueService } from './tomProcessingQueue.service';
import { Rune } from '../entities/rune';

@Controller('toms')
export class TomManagerController {
  constructor(
    private readonly tomManagerService: TomManagerService,
    private readonly tomProcessingQueue: TomProcessingQueueService,
  ) {}

  @Get()
  getMyToms(@Session() session: UserSession) {
    return this.tomManagerService.getMyToms(session.user.id);
  }

  @Get(':tomId')
  getTom(
    @Session() session: UserSession,
    @Param(new ValidationPipe()) params: GetRunesForTomDto,
  ) {
    return this.tomManagerService.getTom(session.user.id, params.tomId);
  }

  @Get(':tomId/runes')
  getRunesForTom(
    @Session() session: UserSession,
    @Param(new ValidationPipe()) params: GetRunesForTomDto,
  ): Promise<Rune[]> {
    return this.tomManagerService.getRunesForTom(session.user.id, params.tomId);
  }

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @UseInterceptors(
    FileInterceptor('pdf', { limits: { fileSize: 20 * 1024 * 1024 } }),
  )
  createTomFromPdf(
    @Session() session: UserSession,
    @UploadedFile() pdf: TomPdfUpload | undefined,
  ) {
    return this.tomProcessingQueue.enqueue(session.user.id, pdf);
  }
}
