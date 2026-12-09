import { type Pool } from 'pg';
import { UnitOfWork } from '../../application/common/unit-of-work';
import { transactionStorage } from './database';

export class PgUnitOfWork extends UnitOfWork {
  constructor(private readonly pool: Pool) {
    super();
  }

  async run<T>(work: () => Promise<T>): Promise<T> {
    if (transactionStorage.getStore()) {
      return work();
    }

    const client = await this.pool.connect();
    let discardClient = false;

    try {
      await client.query('BEGIN');

      const result = await transactionStorage.run(client, work);

      await client.query('COMMIT');

      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {
        discardClient = true;
      });

      throw error;
    } finally {
      client.release(discardClient);
    }
  }
}
