import {
  Global,
  Inject,
  Logger,
  Module,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, types } from 'pg';
import { CommentRepository } from '../application/comments/comment.repository';
import { HealthCheck } from '../application/common/health-check';
import { UnitOfWork } from '../application/common/unit-of-work';
import { TaskFileRepository } from '../application/files/task-file.repository';
import { ProjectRepository } from '../application/projects/project.repository';
import { TaskRepository } from '../application/tasks/task.repository';
import { UserRepository } from '../application/users/user.repository';
import { PgCommentRepository } from './comments/pg-comment.repository';
import { type Env } from './config/env';
import { Database } from './database/database';
import { PgHealthCheck } from './database/pg-health-check';
import { PgUnitOfWork } from './database/pg-unit-of-work';
import { PgTaskFileRepository } from './files/pg-task-file.repository';
import { PgProjectRepository } from './projects/pg-project.repository';
import { PgTaskRepository } from './tasks/pg-task.repository';
import { PgUserRepository } from './users/pg-user.repository';

export const PG_POOL = Symbol('PG_POOL');

const CLIENT_TIMEOUT_MS = 2000;

const typeParsers = {
  getTypeParser(oid: number, format?: 'text' | 'binary') {
    if (oid === types.builtins.DATE) {
      return (value: string) => value;
    }

    if (oid === types.builtins.INT8) {
      return Number;
    }

    return types.getTypeParser(oid, format);
  },
};

function createPool(config: ConfigService<Env, true>): Pool {
  const pool = new Pool({
    connectionString: config.get('DATABASE_URL', { infer: true }),
    connectionTimeoutMillis: CLIENT_TIMEOUT_MS,
    query_timeout: CLIENT_TIMEOUT_MS,
    types: typeParsers,
  });

  pool.on('error', (error) => new Logger('PgPool').error(error.message));

  return pool;
}

function createDatabase(pool: Pool): Database {
  return new Database(pool);
}

function createUnitOfWork(pool: Pool): PgUnitOfWork {
  return new PgUnitOfWork(pool);
}

const ports = [
  UnitOfWork,
  HealthCheck,
  UserRepository,
  ProjectRepository,
  TaskRepository,
  TaskFileRepository,
  CommentRepository,
];

@Global()
@Module({
  providers: [
    { provide: PG_POOL, inject: [ConfigService], useFactory: createPool },
    { provide: Database, inject: [PG_POOL], useFactory: createDatabase },
    { provide: UnitOfWork, inject: [PG_POOL], useFactory: createUnitOfWork },
    { provide: HealthCheck, useClass: PgHealthCheck },
    { provide: UserRepository, useClass: PgUserRepository },
    { provide: ProjectRepository, useClass: PgProjectRepository },
    { provide: TaskRepository, useClass: PgTaskRepository },
    { provide: TaskFileRepository, useClass: PgTaskFileRepository },
    { provide: CommentRepository, useClass: PgCommentRepository },
  ],
  exports: [PG_POOL, ...ports],
})
export class InfrastructureModule implements OnApplicationShutdown {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
