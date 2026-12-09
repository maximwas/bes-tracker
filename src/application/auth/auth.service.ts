import { type Actor } from '../common/actor';
import {
  type LoginRequest,
  type LoginResponse,
  type UserResponse,
} from './auth.dto';

export abstract class AuthService {
  abstract login(input: LoginRequest): Promise<LoginResponse>;
  abstract me(actor: Actor): Promise<UserResponse>;
}
