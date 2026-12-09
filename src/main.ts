import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { setupOpenApi } from './api/openapi';
import { AppModule } from './app.module';
import { type Env } from './infrastructure/config/env';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.enableShutdownHooks();

  setupOpenApi(app);

  const config = app.get<ConfigService<Env, true>>(ConfigService);

  await app.listen(
    config.get('PORT', { infer: true }),
    config.get('HOST', { infer: true }),
  );
}

void bootstrap();
