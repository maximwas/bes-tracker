import { type User, type UserCredentials } from '../../domain/entities';

export abstract class UserRepository {
  abstract findById(id: string): Promise<User | null>;
  abstract findCredentialsByEmail(
    email: string,
  ): Promise<UserCredentials | null>;
}
