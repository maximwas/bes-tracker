import { type Actor } from '../common/actor';
import { NotImplementedError } from '../common/not-implemented.error';
import {
  type LoginRequest,
  type LoginResponse,
  type UserResponse,
} from './auth.dto';
import { AuthService } from './auth.service';

export class StubAuthService extends AuthService {
  async login(_input: LoginRequest): Promise<LoginResponse> {
    throw new NotImplementedError('AuthService.login is not implemented yet');
  }

  async me(_actor: Actor): Promise<UserResponse> {
    throw new NotImplementedError('AuthService.me is not implemented yet');
  }
}
