import { Logger, Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { mikroOrmConfig } from '../mikro-orm.config';
import { AuthService } from '../lib/auth.service';
import { AuthWrapperModule } from '../auth/auth.module';
import { TomManagerModule } from '../tomManager/tomManager.module';

@Module({
  imports: [
    MikroOrmModule.forRoot(mikroOrmConfig),
    AuthWrapperModule.register(),
    TomManagerModule,
  ],
  providers: [AuthService],
})
export class AppModule {}
