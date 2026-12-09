import { type Actor } from '../common/actor';
import { NotImplementedError } from '../common/not-implemented.error';
import {
  type AddCommentRequest,
  type CommentListQuery,
  type CommentPageResponse,
  type CommentResponse,
} from './comment.dto';
import { CommentService } from './comment.service';

export class StubCommentService extends CommentService {
  async list(
    _actor: Actor,
    _taskId: string,
    _query: CommentListQuery,
  ): Promise<CommentPageResponse> {
    throw new NotImplementedError('CommentService.list is not implemented yet');
  }

  async add(
    _actor: Actor,
    _taskId: string,
    _input: AddCommentRequest,
  ): Promise<CommentResponse> {
    throw new NotImplementedError('CommentService.add is not implemented yet');
  }
}
