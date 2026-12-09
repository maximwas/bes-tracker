import {
  Controller,
  Get,
  Inject,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { HealthCheck } from '../application/common/health-check';
import { ApiProblems } from './common/api-problems.decorator';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(@Inject(HealthCheck) private readonly health: HealthCheck) {}

  @Get()
  @ApiOperation({
    summary: 'Liveness and database check',
    description:
      'Public, no token. Use it for load balancer and uptime probes.',
  })
  @ApiOkResponse({
    description: 'The API and its database answer.',
    schema: { example: { status: 'ok' } },
  })
  @ApiProblems({ 503: 'The database does not answer.' })
  async check(): Promise<{ status: 'ok' }> {
    try {
      await this.health.check();
    } catch {
      throw new ServiceUnavailableException({ status: 'unavailable' });
    }

    return { status: 'ok' };
  }
}
