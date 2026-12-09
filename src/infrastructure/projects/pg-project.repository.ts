import { Inject, Injectable } from '@nestjs/common';
import {
  type NewProject,
  type ProjectChanges,
  type ProjectMemberProfile,
  ProjectRepository,
  type ProjectWithRole,
} from '../../application/projects/project.repository';
import { type Project, type ProjectMember } from '../../domain/entities';
import { type ProjectRole } from '../../domain/project-role';
import { Database } from '../database/database';
import { translateDatabaseErrors } from '../database/database-errors';
import { buildSetClause } from '../database/set-clause';

type ProjectRow = {
  id: string;
  name: string;
  description: string | null;
  created_at: Date;
};

type ProjectWithRoleRow = ProjectRow & { role: ProjectRole };

type ProjectMemberRow = {
  project_id: string;
  user_id: string;
  role: ProjectRole;
};

type ProjectMemberProfileRow = ProjectMemberRow & {
  full_name: string;
  email: string;
};

const columnByField: Record<keyof ProjectChanges, string> = {
  name: 'name',
  description: 'description',
};

function toProject(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
  };
}

function toProjectWithRole(row: ProjectWithRoleRow): ProjectWithRole {
  return { ...toProject(row), role: row.role };
}

function toProjectMember(row: ProjectMemberRow): ProjectMember {
  return {
    projectId: row.project_id,
    userId: row.user_id,
    role: row.role,
  };
}

function toProjectMemberProfile(
  row: ProjectMemberProfileRow,
): ProjectMemberProfile {
  return { ...toProjectMember(row), name: row.full_name, email: row.email };
}

@Injectable()
export class PgProjectRepository extends ProjectRepository {
  constructor(@Inject(Database) private readonly database: Database) {
    super();
  }

  async findById(id: string): Promise<Project | null> {
    const [row] = await this.database.query<ProjectRow>(
      `
      SELECT id, name, description, created_at
      FROM projects
      WHERE id = $1
      `,
      [id],
    );

    return row ? toProject(row) : null;
  }

  async findMembership(
    projectId: string,
    userId: string,
  ): Promise<ProjectMember | null> {
    const [row] = await this.database.query<ProjectMemberRow>(
      `
      SELECT project_id, user_id, role
      FROM project_members
      WHERE project_id = $1
        AND user_id = $2
      `,
      [projectId, userId],
    );

    return row ? toProjectMember(row) : null;
  }

  async listForUser(userId: string): Promise<ProjectWithRole[]> {
    const rows = await this.database.query<ProjectWithRoleRow>(
      `
      SELECT p.id, p.name, p.description, p.created_at, m.role
      FROM projects p
      JOIN project_members m ON m.project_id = p.id
      WHERE m.user_id = $1
      ORDER BY p.created_at DESC, p.id DESC
      `,
      [userId],
    );

    return rows.map(toProjectWithRole);
  }

  async create(input: NewProject): Promise<Project> {
    const [row] = await translateDatabaseErrors(
      this.database.query<ProjectRow>(
        `
        INSERT INTO projects (name, description, created_by)
        VALUES ($1, $2, $3)
        RETURNING id, name, description, created_at
        `,
        [input.name, input.description, input.createdBy],
      ),
    );

    return toProject(row as ProjectRow);
  }

  async update(id: string, changes: ProjectChanges): Promise<Project | null> {
    const { assignments, values } = buildSetClause(changes, columnByField, 2);
    const setList = [...assignments, 'updated_at = now()'].join(', ');

    const [row] = await this.database.query<ProjectRow>(
      `
      UPDATE projects
      SET ${setList}
      WHERE id = $1
      RETURNING id, name, description, created_at
      `,
      [id, ...values],
    );

    return row ? toProject(row) : null;
  }

  async addMember(member: ProjectMember): Promise<void> {
    await translateDatabaseErrors(
      this.database.query(
        `
        INSERT INTO project_members (project_id, user_id, role)
        VALUES ($1, $2, $3)
        `,
        [member.projectId, member.userId, member.role],
      ),
    );
  }

  async listMembers(projectId: string): Promise<ProjectMemberProfile[]> {
    const rows = await this.database.query<ProjectMemberProfileRow>(
      `
      SELECT m.project_id, m.user_id, m.role, u.full_name, u.email
      FROM project_members m
      JOIN users u ON u.id = m.user_id
      WHERE m.project_id = $1
      ORDER BY u.full_name, u.id
      `,
      [projectId],
    );

    return rows.map(toProjectMemberProfile);
  }

  async changeMemberRole(member: ProjectMember): Promise<ProjectMember | null> {
    const [row] = await this.database.query<ProjectMemberRow>(
      `
      UPDATE project_members
      SET role = $3
      WHERE project_id = $1
        AND user_id = $2
      RETURNING project_id, user_id, role
      `,
      [member.projectId, member.userId, member.role],
    );

    return row ? toProjectMember(row) : null;
  }

  async removeMember(projectId: string, userId: string): Promise<boolean> {
    const rows = await this.database.query<{ user_id: string }>(
      `
      DELETE FROM project_members
      WHERE project_id = $1
        AND user_id = $2
      RETURNING user_id
      `,
      [projectId, userId],
    );

    return rows.length > 0;
  }
}
