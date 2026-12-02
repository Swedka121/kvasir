# Kvasir

[English](./README.md) | [Українська](./README.uk.md)

**From raw notes to deep understanding.** Kvasir is an EdTech study platform and desktop app developed for **The Best Computer Program 2026** competition. It turns PDFs into a structured, measurable learning cycle.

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
| `TRUSTED_ORIGINS`                | Optional comma-separated list of additional exact browser origins allowed by backend HTTP, auth, and WebSocket CORS. Set this for production domains.                                                    |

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

## Production deployment (Docker)

For a self-hosted production deployment, Docker Compose with PostgreSQL 18 (including pgvector) and Nginx as a TLS-terminating reverse proxy is the recommended setup. Keep PostgreSQL and the backend on the private Compose network; expose only Nginx to the internet. Use HTTPS for all public origins.

### Pull the published images

The CI workflow publishes the backend and lending images to GitHub Container Registry when those apps change on `main` and on releases. `latest` tracks `main` and releases; releases also receive their release tag, while other `main` builds receive a `sha-<commit>` tag. Pull a specific release or SHA tag for repeatable deployments.

```bash
docker pull ghcr.io/swedka121/kvasir/backend:latest
docker pull ghcr.io/swedka121/kvasir/lending:latest
```

Distribute the Tauri bundles from a GitHub Release.

### Configure Docker Compose

Create `.env.production` beside your Compose file. Use strong unique secrets and do not commit this file:

```dotenv
POSTGRES_DB=kvasir
POSTGRES_USER=kvasir
# Use URL-safe characters here, or percent-encode the password in DB_URL.
POSTGRES_PASSWORD=replace-with-a-long-random-database-password
BETTER_AUTH_SECRET=replace-with-a-long-random-auth-secret
BETTER_AUTH_BASE_URL=https://auth.example.com
TRUSTED_ORIGINS=https://auth.example.com,https://app.example.com
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
GCS_BUCKET_NAME=your-private-bucket-name
GOOGLE_CLOUD_LOCATION=us-central1
```

`auth.example.com` below is the public origin for the lending app and API proxy. Nginx sends `/api/` and `/socket.io/` to the backend and other requests to lending. If you host the main frontend at `app.example.com`, set its build-time `NEXT_PUBLIC_BACKEND_URL` and `NEXT_PUBLIC_LENDING_URL` to the URLs below, and include its origin in `TRUSTED_ORIGINS`.

Save this as `compose.yaml`:

```yaml
services:
  db:
    image: pgvector/pgvector:pg18
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql
    healthcheck:
      test:
        ["CMD-SHELL", 'pg_isready -U "$${POSTGRES_USER}" -d "$${POSTGRES_DB}"']
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    image: ghcr.io/swedka121/kvasir/backend:${KVASIR_IMAGE_TAG:-latest}
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
    environment:
      NODE_ENV: production
      PORT: 4000
      DB_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
      BETTER_AUTH_BASE_URL: ${BETTER_AUTH_BASE_URL}
      BETTER_AUTH_SECRET: ${BETTER_AUTH_SECRET}
      TRUSTED_ORIGINS: ${TRUSTED_ORIGINS}
      GOOGLE_CLIENT_ID: ${GOOGLE_CLIENT_ID}
      GOOGLE_CLIENT_SECRET: ${GOOGLE_CLIENT_SECRET}
      GCS_BUCKET_NAME: ${GCS_BUCKET_NAME}
      GOOGLE_CLOUD_LOCATION: ${GOOGLE_CLOUD_LOCATION:-us-central1}
      # For key-file credentials, uncomment this and the matching volume below.
      # GOOGLE_APPLICATION_CREDENTIALS: /run/secrets/google-service-account.json
    # volumes:
    #   - ./google-service-account.json:/run/secrets/google-service-account.json:ro
    expose:
      - "4000"

  lending:
    image: ghcr.io/swedka121/kvasir/lending:${KVASIR_IMAGE_TAG:-latest}
    restart: unless-stopped
    environment:
      PORT: 3001
      HOSTNAME: 0.0.0.0
    expose:
      - "3001"

  nginx:
    image: nginx:stable-alpine
    restart: unless-stopped
    depends_on:
      - backend
      - lending
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro

volumes:
  postgres_data:
```

Save the following as `nginx.conf` and replace the example hostname with yours. Obtain and renew the TLS certificate (for example, with Certbot on the host) before starting Nginx:

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    '' close;
}

server {
    listen 80;
    server_name auth.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name auth.example.com;
    client_max_body_size 25m;
    ssl_certificate /etc/letsencrypt/live/auth.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/auth.example.com/privkey.pem;

    location /api/ {
        proxy_pass http://backend:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /socket.io/ {
        proxy_pass http://backend:4000/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host $host;
        proxy_read_timeout 3600s;
    }

    location /reference {
        proxy_pass http://backend:4000/reference;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://lending:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Start the services from the directory containing `.env.production`, `compose.yaml`, and `nginx.conf`:

```bash
docker compose --env-file .env.production pull
docker compose --env-file .env.production up -d
docker compose --env-file .env.production logs -f backend
```

The backend runs database migrations at startup. Back up the `postgres_data` volume and verify a restore before relying on it. Configure Google Cloud credentials for the backend using the host's workload identity/ADC where available, or mount a service-account key read-only and set `GOOGLE_APPLICATION_CREDENTIALS` to its container path. Grant access to Vertex AI and the configured private bucket. Never expose the database port publicly.

For Google OAuth, add `https://auth.example.com/api/auth/callback/google` as an authorized redirect URI. Add every public frontend origin to `TRUSTED_ORIGINS`, as a comma-separated list without paths or trailing slashes. The backend applies this list to HTTP, Better Auth, and WebSocket origin checks.

To build the static frontend for production, provide its public service URLs at build time:

```bash
NEXT_PUBLIC_BACKEND_URL=https://auth.example.com \
NEXT_PUBLIC_LENDING_URL=https://auth.example.com \
npx nx build @org/frontend --skipNxCache
```

Serve the generated `apps/frontend/out` directory from your frontend host, and ensure its origin is listed in `TRUSTED_ORIGINS`.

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
