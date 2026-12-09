# BES Tracker

Тестове завдання: REST API трекера задач для інженерних проєктів (проєкти, задачі, коментарі, файли до задач, ролі в проєкті).
Стек: NestJS 12, TypeScript, PostgreSQL 18, `pg` (чистий SQL), zod, Swagger.

## Запуск через Docker

```bash
cp .env.example .env   # замініть значення (пароль: openssl rand -hex 16)
docker compose up -d --build
```

| Сервіс       | URL                                                                                |
| ------------ | ---------------------------------------------------------------------------------- |
| API          | http://127.0.0.1:3200 (`/health`)                                                  |
| Swagger UI   | http://127.0.0.1:3200/docs                                                         |
| OpenAPI JSON | http://127.0.0.1:3200/docs-json                                                    |
| pgAdmin      | http://127.0.0.1:5050 (сервер `bes-tracker` уже зареєстровано, пароль БД з `.env`) |
| PostgreSQL   | 127.0.0.1:5433                                                                     |

Контейнер `migrate` виконує `npm run migrate:up` і ідемпотентний `npm run seed`; `api` стартує після його успішного завершення.

## Локальна розробка

```bash
npm install
docker compose up -d db   # лише PostgreSQL
npm run migrate:up
npm run seed
npm run dev               # API з watch
npm test                  # unit-тести
npm run test:integration  # репозиторій на реальній БД (потрібен db)
npm run check             # biome ci + typecheck
```

У `.env` для локального запуску `DATABASE_URL` вказує на `127.0.0.1:5433`.

## Архітектура

```text
src/
  domain/          сутності, статуси, ролі, правила файлів, помилки (чистий TS)
  application/     контракти: абстрактні сервіси, порти репозиторіїв, DTO (zod); по фічах
  infrastructure/  реалізація: pg-пул, UnitOfWork, SQL-репозиторії, конфіг, DI
  api/             контролери, Swagger, фільтр помилок, заглушки сервісів
```

Залежності ведуть лише досередини: `api` -> `application` -> `domain`; `infrastructure` -> `application`/`domain`.
Правило перевіряє Biome (`noRestrictedImports` у `biome.json`): `domain` не імпортує Nest, zod та інші шари; `application` не імпортує Nest, `infrastructure` і `api`. Порушення ламає `npm run check`.

| Шар                    | Стан                                                                                                                                                                                                                          |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain, Infrastructure | реалізовано повністю: схема, міграції, seed, репозиторії, UnitOfWork                                                                                                                                                          |
| Application            | лише контракти: інтерфейси сервісів, порти, DTO                                                                                                                                                                               |
| API                    | контролери з валідацією (400) і повним Swagger; сервіси - явні заглушки в Application поруч з інтерфейсами (`src/application/*/*.service.stub.ts`, `StubProjectService` тощо), кожен метод кидає `NotImplementedError` -> 501 |
| Auth                   | JWT Bearer лише позначено в Swagger                                                                                                                                                                                           |

Порти-контракти без реалізації: `FileStorage`, `JobQueue`, `PasswordHasher`, `TokenIssuer`.

## Ключові рішення

- Репозиторії на чистому SQL через `pg`, як Dapper: SQL видно як текст, рядки мапляться в домен іменованими функціями; без ORM і query builder.
- `UnitOfWork` на `AsyncLocalStorage`: транзакція не передається аргументом, репозиторії беруть поточний клієнт самі; сервіси не знають про `pg`.
- Ключі `uuidv7()`: унікальні без координації й упорядковані за часом, що добре для B-tree.
- `text` + `CHECK` замість `ENUM`: змінити набір значень простою міграцією.
- Складений FK `tasks(project_id, assignee_id)` -> `project_members` з `ON DELETE SET NULL (assignee_id)`: виконавець завжди учасник проєкту, а після видалення учасника задача лишається без виконавця.
- Keyset-пагінація по `(created_at, id)` зі складеними індексами `(project_id, created_at DESC, id DESC)` і `(project_id, status, ...)`: швидкість не залежить від глибини сторінки.
- GIN-індекс `pg_trgm` на `tasks.title` для пошуку `ILIKE '%...%'`.
- Міграція індексу без простою: `CREATE INDEX CONCURRENTLY` в окремій нетранзакційній міграції (`database/migrations/002_tasks_title_trigram_index.ts`), щоб не блокувати запис.
- Оптимістичне блокування: колонка `version`, `UPDATE ... WHERE version = $n`; застаріла версія -> 409.
- Ролі на рівні проєкту (`project_members.role`: owner, manager, engineer); чужий проєкт -> 404, заборонена дія -> 403.
- Помилки як `application/problem+json` (RFC 9457) з полем `code`; один глобальний фільтр.
- Файли як контракт: signed URL, пряме завантаження -> `complete` -> 202 -> обробка воркером черги; статуси `pending`, `uploaded`, `ready`, `failed`. Реалізації сховища й черги немає.

## База даних

Таблиці: `users`, `projects`, `project_members`, `tasks`, `task_files`, `comments`. DDL: `database/sql/`, міграції: `database/migrations/`.

## Тестові дані

`npm run seed` (також у `migrate`) створює 2 проєкти і 4 користувачів; пароль для всіх - константа `testPassword` у `database/seed.ts`.

| Email                   | Warehouse extension | Office fit-out   |
| ----------------------- | ------------------- | ---------------- |
| olena.owner@bes.test    | owner               | не учасник (404) |
| taras.manager@bes.test  | manager             | owner            |
| ihor.engineer@bes.test  | engineer            | engineer         |
| marta.engineer@bes.test | engineer            | engineer         |
