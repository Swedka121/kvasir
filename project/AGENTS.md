<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->

## Pre-commit checks

Installing dependencies from `project/` configures the Husky hook. Before each commit, it formats supported staged files with Prettier and runs Nx lint and typecheck targets for `@org/frontend`, `@org/backend`, and `@org/lending`.

# Agent guide

This file contains project-specific setup information for agents working in the `project/` directory (the Nx workspace). Read it before making changes or running the application.

## Development setup

The Dev Container configuration is in the repository root, one directory above this Nx workspace. Start/reopen the repository in the Dev Container before working on the frontend or backend. PostgreSQL is provided by the container configuration.

The Nx workspace root is this directory (`project/`). Configure the local `.env` here with:

- `DB_URL` for the PostgreSQL connection
- `BETTER_AUTH_BASE_URL` for the backend origin (for example, `http://localhost:4000`; Better Auth is mounted at `/api/auth`)
- `BETTER_AUTH_SECRET` as a private secret
- `NEXT_PUBLIC_BACKEND_URL` for the frontend's backend origin (for example, `http://localhost:4000`)
- `GCS_BUCKET_NAME` for the private Google Cloud Storage bucket used for extracted PDF images
- `GOOGLE_CLOUD_LOCATION` for Vertex AI (optional; defaults to `us-central1`)

The backend uses Google Cloud Application Default Credentials for Vertex AI and Google Cloud Storage. Enable the Vertex AI API and grant the configured identity access to use Gemini models. Locally, configure ADC or set `GOOGLE_APPLICATION_CREDENTIALS` to a service-account key file; do not commit credentials.

Do not expose or commit local environment values. Install dependencies from this directory with `npm install` when needed.

Run the applications in separate terminals from this directory:

```bash
npx nx dev @org/frontend
npx nx serve @org/backend
```

The frontend listens on `http://localhost:3000`; the backend API is at `http://localhost:4000/api`.

The Tauri shell must be started on the host machine, not in the Dev Container. From the host, change to the checked-out `project/` directory and run `bash ./start-tauri.sh`. The script can install Linux packages and Rust/Tauri CLI, requiring network access and possibly `sudo`.

Generate MikroORM migrations from `apps/backend/src/` with the installed MikroORM CLI. Do not write migration files manually. In the installed CLI, the schema-diff command is `npx mikro-orm migration:create`.

## Nx guidance

Use the Nx workspace commands and conventions documented in [`AGENTS.md`](./AGENTS.md). Run Nx commands from this directory.
