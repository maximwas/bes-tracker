import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ApiModule } from './api/api.module';
import { HealthController } from './api/health.controller';
import { validateEnv } from './infrastructure/config/env';
import { InfrastructureModule } from './infrastructure/infrastructure.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: validateEnv,
    }),
    InfrastructureModule,
    ApiModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
