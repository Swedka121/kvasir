import { Module } from '@nestjs/common';
import { ImageManagerService } from './imageManager.service';

@Module({
  providers: [ImageManagerService],
  exports: [ImageManagerService],
})
export class ImageManagerModule {}
