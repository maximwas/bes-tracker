import argon2 from 'argon2';
import pg from 'pg';

const testPassword = 'Test-password-1';

const taskStatuses = ['todo', 'in_progress', 'review', 'done'];

const contentTypes = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/vnd.dwg',
];

const userGroup = 1;
const projectGroup = 2;
const taskGroup = 3;
const commentGroup = 4;
const fileGroup = 5;

function fixedUuid(group: number, index: number): string {
  const head = group.toString(16).padStart(8, '0');
  const tail = index.toString(16).padStart(12, '0');

  return `${head}-0000-7000-8000-${tail}`;
}

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
}

function hoursAfter(isoTimestamp: string, hours: number): string {
  const date = new Date(isoTimestamp);
  date.setUTCHours(date.getUTCHours() + hours);

  return date.toISOString();
}

async function insertRows(
  client: pg.PoolClient,
  table: string,
  columns: string[],
  rows: unknown[][],
): Promise<void> {
  const placeholders = rows.map((row, rowIndex) => {
    const offset = rowIndex * columns.length;
    const numbers = row.map((_, columnIndex) => `$${offset + columnIndex + 1}`);

    return `(${numbers.join(', ')})`;
  });

  await client.query(
    `INSERT INTO ${table} (${columns.join(', ')})
     VALUES ${placeholders.join(', ')}
     ON CONFLICT DO NOTHING`,
    rows.flat(),
  );
}

const users = [
  { email: 'olena.owner@bes.test', fullName: 'Olena Kovalenko' },
  { email: 'taras.manager@bes.test', fullName: 'Taras Shevchuk' },
  { email: 'ihor.engineer@bes.test', fullName: 'Ihor Melnyk' },
  { email: 'marta.engineer@bes.test', fullName: 'Marta Bondar' },
].map((user, index) => ({ ...user, id: fixedUuid(userGroup, index + 1) }));

const projects = [
  {
    name: 'Warehouse extension',
    description: 'Steel frame, power and cabling for the new warehouse hall.',
    members: [
      { user: 0, role: 'owner' },
      { user: 1, role: 'manager' },
      { user: 2, role: 'engineer' },
      { user: 3, role: 'engineer' },
    ],
    taskTitles: [
      'Install bracket supports on grid line C',
      'Route cable tray along the north wall',
      'Mount distribution panel DP-2',
      'Pull conduit from DP-2 to the loading bay',
      'Review anchor bolt layout',
      'Label cable tray segments',
      'Bracket spacing check for the mezzanine',
      'Order fire-rated conduit sleeves',
      'Commission emergency lighting panel',
      'Survey roof penetrations',
      'Update single-line diagram',
      'Replace damaged cable tray cover',
      'Torque check on bracket fasteners',
      'Install grounding bar in panel room',
      'Conduit routing clash with HVAC duct',
      'Submit structural calculations',
      'Mark up drawing revision C',
      'Test panel DP-1 breakers',
      'Pour inspection for slab edge',
      'Fit cable tray dividers',
      'Verify bracket load rating',
      'Prepare handover binder',
      'Walkdown of the loading dock',
      'Close out punch list items',
      'Schedule crane for roof units',
    ],
  },
  {
    name: 'Office fit-out',
    description: 'Interior works and low-voltage systems for the second floor.',
    members: [
      { user: 1, role: 'owner' },
      { user: 2, role: 'engineer' },
      { user: 3, role: 'engineer' },
    ],
    taskTitles: [
      'Mount access control panel at the entrance',
      'Run conduit above the ceiling grid',
      'Bracket for the wall-mounted displays',
      'Pull data cables to the server cabinet',
      'Install cable tray in the corridor',
      'Test fire alarm panel zones',
      'Label patch panel ports',
      'Coordinate partition layout',
      'Approve lighting mockup',
      'Check conduit fill calculations',
      'Install floor boxes in the meeting rooms',
      'Review acoustic ceiling submittal',
      'Hang cable tray supports',
      'Snag list for the reception area',
      'Verify panel schedule against drawings',
    ],
  },
];

const tasks = projects.flatMap((project, projectIndex) =>
  project.taskTitles.map((title, index) => {
    const member = project.members[index % project.members.length];
    const createdAt = hoursAfter(
      '2026-11-01T09:00:00Z',
      index * 6 + projectIndex,
    );

    return {
      id: fixedUuid(taskGroup, projectIndex * 100 + index + 1),
      projectId: fixedUuid(projectGroup, projectIndex + 1),
      title,
      description:
        index % 3 === 0 ? `Details and acceptance notes for: ${title}.` : null,
      status: taskStatuses[index % taskStatuses.length],
      assigneeId: index % 5 === 4 ? null : users[member.user].id,
      deadline:
        index % 4 === 3 ? null : addDays('2026-12-01', ((index * 5) % 60) - 15),
      createdBy: users[project.members[0].user].id,
      createdAt,
      memberUsers: project.members.map((entry) => users[entry.user].id),
    };
  }),
);

const commentBodies = [
  'Checked on site, looks fine.',
  'Waiting for the supplier to confirm delivery.',
  'Drawing revision attached to the task.',
  'Please re-check the dimensions before we proceed.',
  'Done on my side, ready for review.',
];

const comments = tasks.slice(0, 20).map((task, index) => ({
  id: fixedUuid(commentGroup, index + 1),
  taskId: task.id,
  authorId: task.memberUsers[index % task.memberUsers.length],
  body: commentBodies[index % commentBodies.length],
  createdAt: hoursAfter(task.createdAt, 2),
}));

const fileNames = [
  'layout-rev-a.pdf',
  'panel-photo.png',
  'site-photo.jpeg',
  'bracket-detail.dwg',
  'cable-tray-route.pdf',
  'conduit-plan.pdf',
];

const files = fileNames.map((fileName, index) => {
  const task = tasks[index];
  const id = fixedUuid(fileGroup, index + 1);

  return {
    id,
    taskId: task.id,
    uploadedBy: task.memberUsers[0],
    fileName,
    contentType: contentTypes[index % contentTypes.length],
    sizeBytes: (index + 1) * 1_500_000,
    storageKey: `tasks/${task.id}/${id}`,
    createdAt: hoursAfter(task.createdAt, 1),
  };
});

const countedTables = [
  'users',
  'projects',
  'project_members',
  'tasks',
  'comments',
  'task_files',
];

async function seed(): Promise<void> {
  const passwordHash = await argon2.hash(testPassword);
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await insertRows(
      client,
      'users',
      ['id', 'email', 'full_name', 'password_hash'],
      users.map((user) => [user.id, user.email, user.fullName, passwordHash]),
    );

    await insertRows(
      client,
      'projects',
      ['id', 'name', 'description', 'created_by'],
      projects.map((project, index) => [
        fixedUuid(projectGroup, index + 1),
        project.name,
        project.description,
        users[project.members[0].user].id,
      ]),
    );

    await insertRows(
      client,
      'project_members',
      ['project_id', 'user_id', 'role'],
      projects.flatMap((project, index) =>
        project.members.map((member) => [
          fixedUuid(projectGroup, index + 1),
          users[member.user].id,
          member.role,
        ]),
      ),
    );

    await insertRows(
      client,
      'tasks',
      [
        'id',
        'project_id',
        'title',
        'description',
        'status',
        'assignee_id',
        'deadline',
        'created_by',
        'created_at',
        'updated_at',
      ],
      tasks.map((task) => [
        task.id,
        task.projectId,
        task.title,
        task.description,
        task.status,
        task.assigneeId,
        task.deadline,
        task.createdBy,
        task.createdAt,
        task.createdAt,
      ]),
    );

    await insertRows(
      client,
      'comments',
      ['id', 'task_id', 'author_id', 'body', 'created_at'],
      comments.map((comment) => [
        comment.id,
        comment.taskId,
        comment.authorId,
        comment.body,
        comment.createdAt,
      ]),
    );

    await insertRows(
      client,
      'task_files',
      [
        'id',
        'task_id',
        'uploaded_by',
        'file_name',
        'content_type',
        'size_bytes',
        'storage_key',
        'status',
        'created_at',
        'updated_at',
      ],
      files.map((file) => [
        file.id,
        file.taskId,
        file.uploadedBy,
        file.fileName,
        file.contentType,
        file.sizeBytes,
        file.storageKey,
        'ready',
        file.createdAt,
        file.createdAt,
      ]),
    );

    await client.query('COMMIT');

    for (const table of countedTables) {
      const result = await client.query(`SELECT count(*) FROM ${table}`);
      console.log(`${table}: ${result.rows[0].count}`);
    }
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
