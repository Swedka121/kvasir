import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { QuestionsGeneratorService } from './questionsGenerator.service';

@Controller()
export class RuneQuestionsController {
  constructor(
    private readonly questionsGenerator: QuestionsGeneratorService,
  ) {}

  @Post('runes/:runeId/questions')
  @HttpCode(HttpStatus.ACCEPTED)
  generateQuestions(
    @Session() session: UserSession,
    @Param('runeId', ParseUUIDPipe) runeId: string,
  ) {
    return this.questionsGenerator.generateForRune(session.user.id, runeId);
  }

  @Get('rune-tests/:testId')
  getTest(
    @Session() session: UserSession,
    @Param('testId', ParseUUIDPipe) testId: string,
  ) {
    return this.questionsGenerator.getTestForUser(session.user.id, testId);
  }
}
