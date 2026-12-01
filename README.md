# Kvasir

[English](./README.md) | [Українська](./README.uk.md)

**From raw notes to deep understanding.** Kvasir is an EdTech study platform and desktop app developed for **The Best Computer Program 2026** competition. It turns PDFs, DOCX files, pasted text, and notes written in its editor into a structured, measurable learning cycle.

Kvasir addresses three common study problems: mistaking familiarity with text for real understanding, getting explanations that drift beyond the course material, and struggling to organize large notes into manageable topics. Each source becomes a **Tom** (a study collection) containing topic-based **Runes** (learning modules), with each Rune connected to the relevant passages and images from the source.

## How Kvasir works

1. **Import and organize:** Kvasir analyzes the source, splits it into meaningful chunks, and organizes it into 4–8 Runes. Text and image embeddings connect each topic to its source material, forming a focused mini-RAG knowledge base. The system generates questions and flashcards from that content.
2. **Practice active recall:** Learners choose a Rune and answer its flashcards or quiz questions. Results measure recall of key terms, facts, and concepts.
3. **Explain to understand:** In a Feynman-style conversation, learners explain a topic to a curious AI student. The AI uses only passages associated with the selected Rune, asks for simpler explanations or examples, and points out gaps in the learner's reasoning.
4. **Measure mastery:** Kvasir tracks recall and explanation separately. A Rune is marked **Mastered** only when both scores are at least 80%, making progress visible at the topic level.

By grounding study questions and AI feedback in the learner's own material, Kvasir keeps practice focused on the course content instead of an open-ended chatbot's unrelated knowledge.

The repository is an Nx monorepo. Its main components are:

- **Frontend** — Next.js and React web interface, also packaged as a Tauri desktop app.
- **Backend** — NestJS API, PostgreSQL persistence through MikroORM, PDF processing, and Gemini requests through Vertex AI.
- **Lending** — companion Next.js site used for the public landing page and browser-based Google sign-in flow.
- **Shared packages** — reusable UI components and shared TypeScript types.

## Repository layout

The repository root contains the Dev Container configuration; the Nx workspace is in `project/`.

```text
.devcontainer/                 # Development container configuration
README.md
project/
  apps/
    backend/                   # NestJS API and PDF/AI processing
    backend-e2e/               # Backend end-to-end tests
    frontend/                  # Next.js app and Tauri desktop shell
    lending/                   # Landing and browser sign-in app
  packages/
    types/                     # Shared TypeScript types
    ui/                        # Shared React UI components
  .env                         # Local development settings (do not commit)
  start-tauri.sh               # Starts the desktop app on the host
```

## Development setup

### 1. Start the Dev Container and install dependencies

Open the repository in VS Code and choose **Dev Containers: Reopen in Container**. PostgreSQL is provided by the container configuration.

In a terminal inside the container, install dependencies from the Nx workspace:

```bash
cd project
npm install
```

### 2. Configure environment variables

Create `project/.env` (the workspace root) and set the values for your local setup. The example below uses placeholders; replace them with real values locally and never commit credentials.

```dotenv
# PostgreSQL connection string
DB_URL=postgresql://USER:PASSWORD@localhost:5432/DATABASE

# Backend and browser-facing app URLs
BETTER_AUTH_BASE_URL=http://localhost:4000
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000
NEXT_PUBLIC_LENDING_URL=http://localhost:3001

# Better Auth secret: generate a long, random value
BETTER_AUTH_SECRET=replace-with-a-private-random-secret

# Google OAuth credentials for sign-in
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret

# Google Cloud Storage bucket used for extracted PDF images
GCS_BUCKET_NAME=your-private-bucket-name

# Optional: set this when using a service-account key instead of another
# Application Default Credentials (ADC) configuration.
# GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/service-account-key.json

# Optional: defaults to us-central1
GOOGLE_CLOUD_LOCATION=us-central1
```

Environment variable reference:

| Variable                         | Purpose                                                                                                                                                                                                  |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DB_URL`                         | PostgreSQL connection URI. Required by the backend.                                                                                                                                                      |
| `BETTER_AUTH_BASE_URL`           | Canonical backend origin used by Better Auth; use `http://localhost:4000` for local development.                                                                                                         |
| `BETTER_AUTH_SECRET`             | Private secret used by Better Auth. Set a strong random value and keep it out of source control.                                                                                                         |
| `GOOGLE_CLIENT_ID`               | OAuth client ID for Google sign-in.                                                                                                                                                                      |
| `GOOGLE_CLIENT_SECRET`           | OAuth client secret for Google sign-in.                                                                                                                                                                  |
| `NEXT_PUBLIC_BACKEND_URL`        | Backend origin required for frontend API calls and used by auth clients; use `http://localhost:4000` locally.                                                                                            |
| `NEXT_PUBLIC_LENDING_URL`        | Lending app origin used for the browser sign-in and landing-page links; local setup uses `http://localhost:3001`. This `NEXT_PUBLIC_` value is included in browser code, so it must not contain secrets. |
| `GCS_BUCKET_NAME`                | Private Google Cloud Storage bucket for images extracted from PDFs.                                                                                                                                      |
| `GOOGLE_APPLICATION_CREDENTIALS` | Optional path to a Google service-account key file. If omitted, Google Cloud libraries use the configured ADC credentials. Do not commit key files.                                                      |
| `GOOGLE_CLOUD_LOCATION`          | Optional Vertex AI location; defaults to `us-central1`.                                                                                                                                                  |
| `GOOGLE_GEMINI_ENDPOINT`         | Optional Vertex AI API endpoint override; defaults to `aiplatform.us.rep.googleapis.com`.                                                                                                                |

The current backend calls Gemini through Vertex AI and uses Google Cloud credentials; it does not use API-key authentication. `GOOGLE_GEMINI_API_KEY` and `GOOGLE_GEMINI_EMAIL` may be present in older local `.env` files, but are not read by the current project code and are not needed.

For AI processing and extracted-image storage, configure Google Cloud Application Default Credentials (ADC), enable the Vertex AI API, and grant the identity access to use the configured Gemini model and the bucket. `GOOGLE_APPLICATION_CREDENTIALS` is an alternative when using a service-account key file.

For Google sign-in, configure an OAuth client in Google Cloud, allow the local app origins (`http://localhost:3000` and `http://localhost:3001`), and add `http://localhost:4000/api/auth/callback/google` as an authorized redirect URI. Better Auth is mounted on the backend at `/api/auth`.

### 3. Start the apps

Run each app in its own terminal, from `project/` inside the Dev Container:

```bash
# Terminal 1: main web app (http://localhost:3000)
npx nx dev @org/frontend
```

```bash
# Terminal 2: API (http://localhost:4000/api)
npx nx serve @org/backend
```

```bash
# Terminal 3: companion landing/sign-in app (http://localhost:3001)
PORT=3001 npx nx dev @org/lending
```

The backend applies pending database migrations when it starts. The API reference is available at `http://localhost:4000/reference`.

### 4. Run the desktop app (optional)

The Tauri shell must run on the host machine, not inside the Dev Container. First start the frontend, backend, and lending app as above. Then, in a host terminal, run:

```bash
cd /path/to/kvasir/project
bash ./start-tauri.sh
```

The script checks for and may install Linux system dependencies and Rust/Tauri CLI components; it may require network access and `sudo`.

## Common Nx commands

Run these from `project/`:

```bash
npx nx build @org/frontend
npx nx build @org/backend
npx nx test @org/backend
npx nx lint @org/frontend
```

## Development guidance

See [`project/AGENTS.md`](./project/AGENTS.md) for workspace and development guidance.

## License

GPL-3.0
