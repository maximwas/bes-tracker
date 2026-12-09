import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { type Actor } from '../../application/common/actor';
import {
  type AddMemberRequest,
  type ChangeMemberRoleRequest,
  type CreateProjectRequest,
  type ProjectListResponse,
  type ProjectMemberListResponse,
  type ProjectMemberResponse,
  type ProjectResponse,
  type UpdateProjectRequest,
} from '../../application/projects/project.dto';
import { ProjectService } from '../../application/projects/project.service';
import { ApiProblems, ApiProtected } from '../common/api-problems.decorator';
import { CurrentActor } from '../common/current-actor.decorator';
import { uuidParam } from '../common/uuid-param';
import {
  addMemberRequest,
  changeMemberRoleRequest,
  createProjectRequest,
  projectListResponse,
  projectMemberListResponse,
  projectMemberResponse,
  projectResponse,
  updateProjectRequest,
} from './project.openapi';

const projectNotFound =
  'Project does not exist, or you are not a member of it.';

@ApiTags('projects')
@ApiProtected()
@Controller('projects')
export class ProjectsController {
  constructor(
    @Inject(ProjectService) private readonly projects: ProjectService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List my projects',
    description:
      'Projects where you are a member, newest first, each with your role in it. Not paginated.',
  })
  @ApiOkResponse({
    description: 'Your projects.',
    standardSchema: projectListResponse,
  })
  listMine(@CurrentActor() actor: Actor): Promise<ProjectListResponse> {
    return this.projects.listMine(actor);
  }

  @Post()
  @ApiOperation({
    summary: 'Create a project',
    description: 'You become the owner of the new project.',
  })
  @ApiCreatedResponse({
    description: 'Project created; `role` is `owner`.',
    standardSchema: projectResponse,
  })
  @ApiProblems({ 400: 'Invalid body; `errors` names each field.' })
  create(
    @CurrentActor() actor: Actor,
    @Body({ schema: createProjectRequest }) input: CreateProjectRequest,
  ): Promise<ProjectResponse> {
    return this.projects.create(actor, input);
  }

  @Get(':projectId')
  @ApiOperation({
    summary: 'Get a project with your role in it',
    description:
      'Name, description and creation time of the project, plus your `role` in it (`owner`, `manager` or `engineer`).',
  })
  @ApiOkResponse({
    description: 'The project.',
    standardSchema: projectResponse,
  })
  @ApiProblems({ 400: 'projectId is not a UUID.', 404: projectNotFound })
  get(
    @CurrentActor() actor: Actor,
    @Param('projectId', uuidParam('projectId')) projectId: string,
  ): Promise<ProjectResponse> {
    return this.projects.get(actor, projectId);
  }

  @Patch(':projectId')
  @ApiOperation({
    summary: 'Edit name or description',
    description:
      'Owner only. Send only the fields you change; `description: null` clears it.',
  })
  @ApiOkResponse({
    description: 'Project updated.',
    standardSchema: projectResponse,
  })
  @ApiProblems({
    400: 'Invalid body or projectId; `errors` names each field.',
    403: 'Only the project owner edits the project.',
    404: projectNotFound,
  })
  update(
    @CurrentActor() actor: Actor,
    @Param('projectId', uuidParam('projectId')) projectId: string,
    @Body({ schema: updateProjectRequest }) input: UpdateProjectRequest,
  ): Promise<ProjectResponse> {
    return this.projects.update(actor, projectId, input);
  }

  @Get(':projectId/members')
  @ApiOperation({
    summary: 'List project members',
    description:
      'Every member with their role, ordered by name. Roles: `owner` manages members and the project; `manager` edits, assigns and deletes tasks; `engineer` creates tasks, moves his own tasks, uploads files and comments. Use these users as task assignees.',
  })
  @ApiOkResponse({
    description: 'The members.',
    standardSchema: projectMemberListResponse,
  })
  @ApiProblems({ 400: 'projectId is not a UUID.', 404: projectNotFound })
  listMembers(
    @CurrentActor() actor: Actor,
    @Param('projectId', uuidParam('projectId')) projectId: string,
  ): Promise<ProjectMemberListResponse> {
    return this.projects.listMembers(actor, projectId);
  }

  @Post(':projectId/members')
  @ApiOperation({
    summary: 'Add a member',
    description:
      'Owner only. Adds the existing user with this `email` and the given role.',
  })
  @ApiCreatedResponse({
    description: 'Member added.',
    standardSchema: projectMemberResponse,
  })
  @ApiProblems({
    400: 'Invalid body or projectId; `errors` names each field.',
    403: 'Only the project owner manages members.',
    404: 'Project does not exist or you are not a member of it, or no user has this email.',
    409: 'The user is already a member of this project.',
  })
  addMember(
    @CurrentActor() actor: Actor,
    @Param('projectId', uuidParam('projectId')) projectId: string,
    @Body({ schema: addMemberRequest }) input: AddMemberRequest,
  ): Promise<ProjectMemberResponse> {
    return this.projects.addMember(actor, projectId, input);
  }

  @Patch(':projectId/members/:userId')
  @ApiOperation({
    summary: "Change a member's role",
    description: 'Owner only. A project always keeps at least one owner.',
  })
  @ApiOkResponse({
    description: 'Role changed.',
    standardSchema: projectMemberResponse,
  })
  @ApiProblems({
    400: 'Invalid body or path id; `errors` names each field.',
    403: 'Only the project owner manages members.',
    404: 'Project or member does not exist, or you are not a member of the project.',
    422: 'The change would leave the project without an owner.',
  })
  changeMemberRole(
    @CurrentActor() actor: Actor,
    @Param('projectId', uuidParam('projectId')) projectId: string,
    @Param('userId', uuidParam('userId')) userId: string,
    @Body({ schema: changeMemberRoleRequest }) input: ChangeMemberRoleRequest,
  ): Promise<ProjectMemberResponse> {
    return this.projects.changeMemberRole(actor, projectId, userId, input);
  }

  @Delete(':projectId/members/:userId')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Remove a member',
    description:
      'Owner only. Tasks of this project assigned to the removed user become unassigned (`assigneeId: null`); their comments and files stay. A project always keeps at least one owner.',
  })
  @ApiNoContentResponse({ description: 'Member removed.' })
  @ApiProblems({
    400: 'A path id is not a UUID.',
    403: 'Only the project owner manages members.',
    404: 'Project or member does not exist, or you are not a member of the project.',
    422: 'The removal would leave the project without an owner.',
  })
  removeMember(
    @CurrentActor() actor: Actor,
    @Param('projectId', uuidParam('projectId')) projectId: string,
    @Param('userId', uuidParam('userId')) userId: string,
  ): Promise<void> {
    return this.projects.removeMember(actor, projectId, userId);
  }
}
