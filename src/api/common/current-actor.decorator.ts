import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { type Actor } from '../../application/common/actor';

function readActor(_data: unknown, context: ExecutionContext): Actor {
  return context.switchToHttp().getRequest<{ user: Actor }>().user;
}

export const CurrentActor = createParamDecorator(readActor);
