import { Body, Controller, Get, HttpCode, Inject, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  type LoginRequest,
  type LoginResponse,
  type UserResponse,
} from '../../application/auth/auth.dto';
import { AuthService } from '../../application/auth/auth.service';
import { type Actor } from '../../application/common/actor';
import { ApiProblems, ApiProtected } from '../common/api-problems.decorator';
import { CurrentActor } from '../common/current-actor.decorator';
import { loginRequest, loginResponse, userResponse } from './auth.openapi';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Log in with email and password',
    description:
      'Returns a JWT access token. Send it on every other request as `Authorization: Bearer <accessToken>`. ' +
      'When `expiresAt` has passed, log in again: there is no refresh token.',
  })
  @ApiOkResponse({
    description: 'Credentials are valid.',
    standardSchema: loginResponse,
  })
  @ApiProblems({
    400: 'Email is not an email or password is empty; `errors` names each field.',
    401: 'Email or password is wrong.',
    501: 'Not implemented yet: the service behind this endpoint is a contract only.',
  })
  login(
    @Body({ schema: loginRequest }) input: LoginRequest,
  ): Promise<LoginResponse> {
    return this.auth.login(input);
  }

  @Get('me')
  @ApiProtected()
  @ApiOperation({
    summary: 'Get the current user',
    description:
      'The user the bearer token belongs to. Use it to show who is logged in.',
  })
  @ApiOkResponse({
    description: 'The current user.',
    standardSchema: userResponse,
  })
  me(@CurrentActor() actor: Actor): Promise<UserResponse> {
    return this.auth.me(actor);
  }
}
