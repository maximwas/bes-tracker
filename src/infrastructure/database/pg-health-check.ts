import { Inject, Injectable } from '@nestjs/common';
import { HealthCheck } from '../../application/common/health-check';
import { Database } from './database';

@Injectable()
export class PgHealthCheck extends HealthCheck {
  constructor(@Inject(Database) private readonly database: Database) {
    super();
  }

  async check(): Promise<void> {
    await this.database.query('SELECT 1');
  }
}
