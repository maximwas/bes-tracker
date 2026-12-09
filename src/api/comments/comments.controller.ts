import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  type AddCommentRequest,
  type CommentListQuery,
  type CommentPageResponse,
  type CommentResponse,
} from '../../application/comments/comment.dto';
import { CommentService } from '../../application/comments/comment.service';
import { type Actor } from '../../application/common/actor';
import { ApiProblems, ApiProtected } from '../common/api-problems.decorator';
import { CurrentActor } from '../common/current-actor.decorator';
import { uuidParam } from '../common/uuid-param';
import {
  addCommentRequest,
  commentListQuery,
  commentPageResponse,
  commentResponse,
} from './comment.openapi';

const taskNotFound =
  'Task does not exist, or you are not a member of its project.';

@ApiTags('comments')
@ApiProtected()
@Controller('tasks/:taskId/comments')
export class CommentsController {
  constructor(
    @Inject(CommentService) private readonly comments: CommentService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List comments of a task',
    description:
      'Keyset pagination, newest first. Request the first page without `cursor`; while `nextCursor` is not null, pass it as `cursor` to get the next page.',
  })
  @ApiOkResponse({
    description: 'One page of comments.',
    standardSchema: commentPageResponse,
  })
  @ApiProblems({
    400: 'Invalid query, malformed cursor or taskId is not a UUID; `errors` names each field.',
    404: taskNotFound,
  })
  list(
    @CurrentActor() actor: Actor,
    @Param('taskId', uuidParam('taskId')) taskId: string,
    @Query({ schema: commentListQuery }) query: CommentListQuery,
  ): Promise<CommentPageResponse> {
    return this.comments.list(actor, taskId, query);
  }

  @Post()
  @ApiOperation({
    summary: 'Add a comment',
    description:
      'Any project member comments. Leading and trailing spaces are trimmed.',
  })
  @ApiCreatedResponse({
    description: 'Comment added.',
    standardSchema: commentResponse,
  })
  @ApiProblems({
    400: 'Empty or too long body, or taskId is not a UUID; `errors` names each field.',
    404: taskNotFound,
  })
  add(
    @CurrentActor() actor: Actor,
    @Param('taskId', uuidParam('taskId')) taskId: string,
    @Body({ schema: addCommentRequest }) input: AddCommentRequest,
  ): Promise<CommentResponse> {
    return this.comments.add(actor, taskId, input);
  }
}
