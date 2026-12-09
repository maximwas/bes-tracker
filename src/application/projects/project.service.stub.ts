import { type Actor } from '../common/actor';
import { NotImplementedError } from '../common/not-implemented.error';
import {
  type AddMemberRequest,
  type ChangeMemberRoleRequest,
  type CreateProjectRequest,
  type ProjectListResponse,
  type ProjectMemberListResponse,
  type ProjectMemberResponse,
  type ProjectResponse,
  type UpdateProjectRequest,
} from './project.dto';
import { ProjectService } from './project.service';

export class StubProjectService extends ProjectService {
  async listMine(_actor: Actor): Promise<ProjectListResponse> {
    throw new NotImplementedError(
      'ProjectService.listMine is not implemented yet',
    );
  }

  async get(_actor: Actor, _projectId: string): Promise<ProjectResponse> {
    throw new NotImplementedError('ProjectService.get is not implemented yet');
  }

  async create(
    _actor: Actor,
    _input: CreateProjectRequest,
  ): Promise<ProjectResponse> {
    throw new NotImplementedError(
      'ProjectService.create is not implemented yet',
    );
  }

  async update(
    _actor: Actor,
    _projectId: string,
    _input: UpdateProjectRequest,
  ): Promise<ProjectResponse> {
    throw new NotImplementedError(
      'ProjectService.update is not implemented yet',
    );
  }

  async listMembers(
    _actor: Actor,
    _projectId: string,
  ): Promise<ProjectMemberListResponse> {
    throw new NotImplementedError(
      'ProjectService.listMembers is not implemented yet',
    );
  }

  async addMember(
    _actor: Actor,
    _projectId: string,
    _input: AddMemberRequest,
  ): Promise<ProjectMemberResponse> {
    throw new NotImplementedError(
      'ProjectService.addMember is not implemented yet',
    );
  }

  async changeMemberRole(
    _actor: Actor,
    _projectId: string,
    _userId: string,
    _input: ChangeMemberRoleRequest,
  ): Promise<ProjectMemberResponse> {
    throw new NotImplementedError(
      'ProjectService.changeMemberRole is not implemented yet',
    );
  }

  async removeMember(
    _actor: Actor,
    _projectId: string,
    _userId: string,
  ): Promise<void> {
    throw new NotImplementedError(
      'ProjectService.removeMember is not implemented yet',
    );
  }
}
