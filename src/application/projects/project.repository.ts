import {
  type Project,
  type ProjectMember,
  type User,
} from '../../domain/entities';
import { type ProjectRole } from '../../domain/project-role';

export type ProjectWithRole = Project & { role: ProjectRole };

export type ProjectMemberProfile = ProjectMember & Pick<User, 'name' | 'email'>;

export type NewProject = {
  name: string;
  description: string | null;
  createdBy: string;
};

export type ProjectChanges = {
  name?: string;
  description?: string | null;
};

export abstract class ProjectRepository {
  abstract findById(id: string): Promise<Project | null>;
  abstract findMembership(
    projectId: string,
    userId: string,
  ): Promise<ProjectMember | null>;
  abstract listForUser(userId: string): Promise<ProjectWithRole[]>;
  abstract create(input: NewProject): Promise<Project>;
  abstract update(id: string, changes: ProjectChanges): Promise<Project | null>;
  abstract addMember(member: ProjectMember): Promise<void>;
  abstract listMembers(projectId: string): Promise<ProjectMemberProfile[]>;
  abstract changeMemberRole(
    member: ProjectMember,
  ): Promise<ProjectMember | null>;
  abstract removeMember(projectId: string, userId: string): Promise<boolean>;
}
