import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { RuneImageSch } from '../entities/runeImage';
import { RuneSch } from '../entities/rune';
import { RuneTextSch } from '../entities/runeText';
import { TomSch } from '../entities/tom';
import { ChatController } from './chat.controller';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';

@Module({
  imports: [
    MikroOrmModule.forFeature({
      entities: [RuneSch, RuneTextSch, RuneImageSch, TomSch],
    }),
    AiModule,
  ],
  controllers: [ChatController],
  providers: [ChatGateway, ChatService],
})
export class ChatModule {}
