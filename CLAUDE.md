# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

pnpm monorepo (`pnpm-workspace.yaml` → `apps/*`) with two independent TypeScript apps:

- `apps/web`: React 19 + Vite 8 SPA (scaffolded with `create-vite`, `react-ts` template). Dev server on port 5173.
- `apps/api`: NestJS 12 HTTP API (scaffolded with `@nestjs/cli`). Listens on `PORT`, default 3000.

The apps share no code or package. In development, Vite proxies `/api/*` to the API (`/api/users` → `http://localhost:3000/users`; override the target with `API_PROXY_TARGET`). The API has no CORS setup, so a production deploy must either serve it under `/api` on the same origin, or set `VITE_API_URL` at build time and enable CORS.

There is one git repository, at the root. The apps must not have their own `.git`, and each app keeps its own `.gitignore`.

## Commands

Run everything from the root. Use pnpm, not npm. Both apps are filtered by package name (`web`, `api`).

```sh
pnpm install
pnpm dev                 # both apps in parallel (each app's "dev" script)
pnpm dev:web | pnpm dev:api
pnpm build               # both; or build:web / build:api
pnpm lint                # oxlint in both apps
pnpm test                # unit tests in both apps (Vitest)
pnpm db:up               # start PostgreSQL in Docker (the API needs it); db:down stops it
pnpm db:seed             # fill the development database with sample posts; safe to run again

pnpm web <script|cmd>    # any script/command inside apps/web, e.g. `pnpm web add axios`
pnpm api <script|cmd>    # same for apps/api, e.g. `pnpm api test:e2e`, `pnpm api exec nest g resource users`
```

Running a single API test:

```sh
pnpm api test src/app.controller.spec.ts      # one file
pnpm api test -t "should return"              # by test name
```



## Conventions that matter

- **Lint is oxlint, not ESLint** in both apps (`.oxlintrc.json`). The API also uses Prettier (`pnpm api format`).
- **The API is ESM-only.** Relative imports must end in `.js` (`import { AppService } from './app.service.js'`), `__dirname` does not exist (use `import.meta.dirname`), and `src/main.ts` uses top-level `await`.
- **API tests run on Vitest, not Jest.** Use `vi.fn()` for mocks. Unit tests are `*.spec.ts` next to the source (`vitest.config.ts`). E2E tests are `test/*.e2e-spec.ts` (`vitest.config.e2e.ts`). Both configs enable `globals` and resolve tsconfig path aliases.
- **The web build type-checks first** (`tsc -b && vite build`), using the `tsconfig.app.json` / `tsconfig.node.json` project references.
- `@nestjs/observe` (third-party telemetry) was deliberately left out (`--no-observe`). Do not add it unless the user asks, even though `apps/api/AGENTS.md` suggests it.

## Frontend (`apps/web`)

**Atomic design.** Components live under `src/components/`, one level per folder:

- `atoms/`: smallest UI pieces with no dependency on other components (Button, Input, Label, Icon).
- `molecules/`: small groups of atoms that do one job together (SearchField = Label + Input + Button).
- `organisms/`: larger sections built from molecules and atoms (Header, PostList).
- `templates/`: page layouts that arrange organisms. They take their content through props and children and hold no data.
- Pages go in `src/pages/`. They fill templates with real data and are the only layer that fetches data or talks to the API.

A component may import only from its own level or a lower one; atoms never import molecules. Each component gets its own folder (`atoms/Button/Button.tsx`, `Button.test.tsx`, `index.ts`).

**API calls** go through the axios instance in `src/services/api.ts`, which adds the bearer token. Each resource has its functions in `src/services/` (such as `auth.ts`), and pages call those functions, never axios directly. The token is stored by `src/services/session.ts`: `localStorage` with "Lembrar-me", `sessionStorage` without it. Components follow the session with the `useSignedIn` hook (`src/hooks/`). When the API answers 401, `api.ts` drops the token and repeats a `GET` as a visitor.

**Screens with the main menu** use `AppTemplate` with `SideMenu` (the feed today, the post details later). The feed keeps its filters in the address (`?busca=&tag=&ordem=`).

**Tailwind CSS** handles all styling with utility classes in the JSX. Do not add new `.css` files, CSS modules or inline `style` objects; put shared design tokens in the Tailwind theme.

**Variants use CVA** (`class-variance-authority`). When classes depend on a prop or state, declare them with `cva()` in the component's file and take the prop types from `VariantProps`; do not join class strings by hand. Components without variants keep a plain `className`.

**Colors come from the project palette**, defined in `@theme` in `apps/web/src/index.css`. Never put a color value in a class (`bg-[#171d1f]`) or use Tailwind's default palette (`text-gray-500`); `white` is the one exception, since the style guide includes it.

| Token | Figma name | Used for |
|---|---|---|
| `primary` | Verde destaque | buttons, links, focus outline |
| `primary-light` | Verde pastel | not used yet |
| `on-primary` | Verde petróleo | text on `primary` |
| `bg` | Grafite | page background |
| `surface` | Cinza escuro | cards, text inside fields |
| `muted-dark` | Cinza | not used yet |
| `muted` | Cinza médio | field background, secondary text |
| `muted-light` | Cinza claro | tags, text inside cards |
| `offwhite` | Offwhite | main text |

The design's `$editor-shadow` is `shadow-editor`.

If a design needs a color that is not in the table, add it to `@theme` with its Figma name in a comment, and to this table. When the style guide's label and the color applied in Figma differ, use the applied one (Grafite is `#00090e`, not `#01080e`).

**Sizes come from Tailwind's scale.** Never use arbitrary values (`text-[15px]`, `w-[407px]`); round the Figma value to the nearest token, even if the result is a pixel or two off.

- **Font sizes** used so far, from the Figma value: 15px → `text-base`, 18px → `text-lg`, 22px → `text-xl`, 26px → `text-2xl`, 31px → `text-3xl`. Figma uses a 1.5 line height, so add `/normal` from `text-lg` up (`text-lg/normal`). Form fields never go below `text-base`, because iOS Safari zooms in on smaller ones.
- **Widths, spacing and positions:** divide the pixels by 4 (`w-102` = 408px for 407px). Quarter steps such as `pl-19.5` also work.

**Every component has a test** next to it (`Component.test.tsx`). At minimum the test covers the component's essential use: it renders with its main props, and its main interaction works (click, typing, callback fired). Use Vitest and React Testing Library, and query the way a user would (`getByRole`, `getByLabelText`) rather than by class names or test IDs. Do not consider a component done until its test passes.

Run the web tests with `pnpm web test`.

## Backend (`apps/api`): REST

Every endpoint must follow REST:

- **URLs name resources, not actions.** Use plural nouns in kebab-case (`/users`, `/blog-posts/:id`), never verbs (`/getUsers`, `/users/create`). Nest one level at most for real ownership (`/users/:id/posts`); go deeper with query params or top-level resources.
- **HTTP methods carry the meaning:**
  - `GET` reads and never changes state.
  - `POST` creates on a collection.
  - `PUT` replaces the whole resource and is idempotent.
  - `PATCH` updates part of it.
  - `DELETE` removes it and is idempotent.
- **Status codes are exact:**
  - `200` read or update with a body.
  - `201 Created` with a `Location` header and the created resource.
  - `204 No Content` for a delete or an update with no body.
  - `400` malformed input or failed validation.
  - `401` not authenticated; `403` authenticated but not allowed.
  - `404` resource missing.
  - `409` conflict, such as a duplicate.
  - `422` valid shape but rejected by a business rule.
  - Never return `200` with an error in the body.
- **Collections use query params** for filtering, sorting and pagination (`?status=active&sort=-createdAt&page=2&limit=20`). Paginated responses return the items plus pagination metadata.
- **Errors throw Nest's `HttpException` subclasses** (`NotFoundException`, `ConflictException`, …), so every error uses the same body (`statusCode`, `message`, `error`). Do not build error responses by hand in controllers.
- **Requests are stateless.** Each request carries its own auth (for example `Authorization: Bearer`); no server-side session state.
- **Bodies are JSON in camelCase**, except file uploads, which are `multipart/form-data` on their own sub-resource (`PUT /posts/:id/thumbnail`). Validate every input (body, params, query) with a validation pipe. Response DTOs never expose internal fields such as password hashes.
- **Organize by resource** (`nest g resource <name>`): one module, controller, service and DTOs per resource. Controllers handle HTTP; business logic lives in services.

**Authentication** uses `@nestjs/authentication` (the current Nest docs), not `@nestjs/jwt` or Passport:

- Its guard is global, so every route needs a bearer token. Open a route with `@Public()` plus `@ApiSecurity({})`, and read the user with `@CurrentUser()`.
- For a route that visitors can use but that shows more when signed in, use `@Authenticate({ optional: true })`: `@CurrentUser()` is null for visitors, and an expired token still gets a 401.
- `JWT_SECRET` (at least 32 bytes) is required in `apps/api/.env`; copy `.env.example`.

**Swagger** is at `/docs`. Document every endpoint's input and outputs, errors included (`@ApiProperty` on DTOs, `@Api…Response` on handlers).

**Data lives in PostgreSQL**, accessed through TypeORM (`@nestjs/typeorm`):

- `docker-compose.yml` runs the database and keeps its data in the `postgres_data` volume. `pnpm db:up` starts it and `pnpm db:down` stops it, keeping the data. `docker compose down -v` deletes the data.
- `DATABASE_URL` is required in `apps/api/.env`.
- Entities are `*.entity.ts` in their resource's folder, with an explicit `type` on every column. Services inject `Repository<T>` and never return an entity that holds internal fields.
- The schema changes only through migrations (`synchronize` is off), and pending ones run when the API starts. After changing an entity, start the database and run `pnpm api migration:generate src/database/migrations/<kebab-name>`. `pnpm api migration:revert` undoes the last one.
- List every new entity and migration in `src/database/database-options.ts`.
- Post search is PostgreSQL full text search, through the `post_search_vector()` function and its index (see the `add-posts-search` migration). A change to what is searched needs a migration that recreates both.
- Thumbnails are files in `UPLOADS_DIR` (default `apps/api/uploads`, not in git); the database keeps only their names. Posts without one have `thumbnailUrl: null`, and the web shows a placeholder.
- `pnpm db:seed` (`src/database/seed.ts`, images in `apps/api/seed/images`) applies pending migrations and adds sample users, posts, likes and comments. It skips rows that exist. Sign in with `julio@example.com` / `code-connect`.
- Unit tests mock the repository. E2E tests need `pnpm db:up` and use their own `code_connect_test` database, recreated on every run.

## Git: Conventional Commits

Both apps share the root repo, and every commit follows [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

- **Types:**
  - `feat`, `fix`: features and bug fixes.
  - `refactor`, `perf`: code changes that add no feature and fix no bug.
  - `test`, `docs`, `style`: tests, documentation, formatting.
  - `build`: dependencies and build setup. `ci`: CI.
  - `chore`: other maintenance.
- **Scope** names the part of the repo the commit touches: `web`, `api`, or `root` for workspace-level files (root `package.json`, `pnpm-workspace.yaml`, `CLAUDE.md`). A commit that touches several areas for one purpose can leave the scope out.
- **Description:** imperative mood, lowercase, no trailing period, at most about 72 characters (`feat(api): add pagination to users list`).
- **Breaking changes:** add `!` after the type or scope (`feat(api)!: rename users endpoint`) and a `BREAKING CHANGE:` footer.
- **One logical change per commit.** Do not mix web and api changes in one commit unless they belong to the same change.
