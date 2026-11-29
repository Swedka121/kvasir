import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  ValidationPipe,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  Session,
  type UserSession,
} from '@thallesp/nestjs-better-auth';
import { TomManagerService, type TomPdfUpload } from './tomManager.service';
import { GetRunesForTomDto } from './dto/get-runes-for-tom.dto';

@Controller('toms')
export class TomManagerController {
  constructor(private readonly tomManagerService: TomManagerService) {}

  @Get()
  getMyToms(@Session() session: UserSession) {
    return this.tomManagerService.getMyToms(session.user.id);
  }

  @Get(':tomId/runes')
  getRunesForTom(
    @Session() session: UserSession,
    @Param(new ValidationPipe()) params: GetRunesForTomDto,
  ) {
    return this.tomManagerService.getRunesForTom(
      session.user.id,
      params.tomId,
    );
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('pdf', { limits: { fileSize: 20 * 1024 * 1024 } }),
  )
  createTomFromPdf(
    @Session() session: UserSession,
    @Body('icon') icon: string | undefined,
    @UploadedFile() pdf: TomPdfUpload | undefined,
  ) {
    return this.tomManagerService.createTomFromPdf(
      session.user.id,
      icon,
      pdf,
    );
  }
}
