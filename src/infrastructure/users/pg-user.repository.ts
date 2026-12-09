import { Inject, Injectable } from '@nestjs/common';
import { UserRepository } from '../../application/users/user.repository';
import { type User, type UserCredentials } from '../../domain/entities';
import { Database } from '../database/database';

type UserRow = {
  id: string;
  email: string;
  full_name: string;
  password_hash: string;
  created_at: Date;
};

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.full_name,
    createdAt: row.created_at,
  };
}

function toUserCredentials(row: UserRow): UserCredentials {
  return { ...toUser(row), passwordHash: row.password_hash };
}

@Injectable()
export class PgUserRepository extends UserRepository {
  constructor(@Inject(Database) private readonly database: Database) {
    super();
  }

  async findById(id: string): Promise<User | null> {
    const [row] = await this.database.query<UserRow>(
      `
      SELECT id, email, full_name, password_hash, created_at
      FROM users
      WHERE id = $1
      `,
      [id],
    );

    return row ? toUser(row) : null;
  }

  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    const [row] = await this.database.query<UserRow>(
      `
      SELECT id, email, full_name, password_hash, created_at
      FROM users
      WHERE lower(email) = lower($1)
      `,
      [email],
    );

    return row ? toUserCredentials(row) : null;
  }
}
