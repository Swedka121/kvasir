import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('runes/:runeId')
  getRune(
    @Session() session: UserSession,
    @Param('runeId', ParseUUIDPipe) runeId: string,
  ) {
    return this.chatService.getRuneForUser(session.user.id, runeId);
  }
}
