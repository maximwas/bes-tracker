import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AuthService } from '../application/auth/auth.service';
import { StubAuthService } from '../application/auth/auth.service.stub';
import { CommentService } from '../application/comments/comment.service';
import { StubCommentService } from '../application/comments/comment.service.stub';
import { TaskFileService } from '../application/files/task-file.service';
import { StubTaskFileService } from '../application/files/task-file.service.stub';
import { ProjectService } from '../application/projects/project.service';
import { StubProjectService } from '../application/projects/project.service.stub';
import { TaskService } from '../application/tasks/task.service';
import { StubTaskService } from '../application/tasks/task.service.stub';
import { AuthController } from './auth/auth.controller';
import { CommentsController } from './comments/comments.controller';
import {
  ProblemDetailsFilter,
  toRequestValidationException,
} from './common/problem-details';
import { TaskFilesController } from './files/task-files.controller';
import { ProjectsController } from './projects/projects.controller';
import { TasksController } from './tasks/tasks.controller';

@Module({
  controllers: [
    AuthController,
    ProjectsController,
    TasksController,
    TaskFilesController,
    CommentsController,
  ],
  providers: [
    { provide: AuthService, useClass: StubAuthService },
    { provide: ProjectService, useClass: StubProjectService },
    { provide: TaskService, useClass: StubTaskService },
    { provide: TaskFileService, useClass: StubTaskFileService },
    { provide: CommentService, useClass: StubCommentService },
    {
      provide: APP_PIPE,
      useValue: new StandardSchemaValidationPipe({
        exceptionFactory: toRequestValidationException,
      }),
    },
    { provide: APP_FILTER, useClass: ProblemDetailsFilter },
  ],
})
export class ApiModule {}
