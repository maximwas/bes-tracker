import { type Actor } from '../common/actor';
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

export abstract class ProjectService {
  abstract listMine(actor: Actor): Promise<ProjectListResponse>;
  abstract get(actor: Actor, projectId: string): Promise<ProjectResponse>;
  abstract create(
    actor: Actor,
    input: CreateProjectRequest,
  ): Promise<ProjectResponse>;
  abstract update(
    actor: Actor,
    projectId: string,
    input: UpdateProjectRequest,
  ): Promise<ProjectResponse>;
  abstract listMembers(
    actor: Actor,
    projectId: string,
  ): Promise<ProjectMemberListResponse>;
  abstract addMember(
    actor: Actor,
    projectId: string,
    input: AddMemberRequest,
  ): Promise<ProjectMemberResponse>;
  abstract changeMemberRole(
    actor: Actor,
    projectId: string,
    userId: string,
    input: ChangeMemberRoleRequest,
  ): Promise<ProjectMemberResponse>;
  abstract removeMember(
    actor: Actor,
    projectId: string,
    userId: string,
  ): Promise<void>;
}
