import { type Actor } from '../common/actor';
import {
  type AddCommentRequest,
  type CommentListQuery,
  type CommentPageResponse,
  type CommentResponse,
} from './comment.dto';

export abstract class CommentService {
  abstract list(
    actor: Actor,
    taskId: string,
    query: CommentListQuery,
  ): Promise<CommentPageResponse>;
  abstract add(
    actor: Actor,
    taskId: string,
    input: AddCommentRequest,
  ): Promise<CommentResponse>;
}
