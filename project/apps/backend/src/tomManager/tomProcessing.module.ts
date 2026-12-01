import { Module } from '@nestjs/common';
import { TomProcessingGateway } from './tomProcessing.gateway';

@Module({
  providers: [TomProcessingGateway],
  exports: [TomProcessingGateway],
})
export class TomProcessingModule {}
