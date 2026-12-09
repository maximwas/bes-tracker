import { type Comment } from '../../domain/entities';
import { type CursorPage, type PageRequest } from '../common/pagination';

export type NewComment = Pick<Comment, 'taskId' | 'authorId' | 'body'>;

export abstract class CommentRepository {
  abstract listByTask(
    taskId: string,
    page: PageRequest,
  ): Promise<CursorPage<Comment>>;
  abstract create(input: NewComment): Promise<Comment>;
}
