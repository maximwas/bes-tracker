import { AsyncLocalStorage } from 'node:async_hooks';
import { type Pool, type PoolClient } from 'pg';

export const transactionStorage = new AsyncLocalStorage<PoolClient>();

export class Database {
  constructor(private readonly pool: Pool) {}

  async query<Row>(text: string, values: unknown[] = []): Promise<Row[]> {
    const client = transactionStorage.getStore() ?? this.pool;
    const result = await client.query(text, values);

    return result.rows as Row[];
  }
}
