# GitCon UI

[![CI](https://github.com/RinzlerN26/Gitcon-UI/actions/workflows/ci.yml/badge.svg)](https://github.com/RinzlerN26/Gitcon-UI/actions/workflows/ci.yml)

GitCon UI is the React-based web dashboard for GitCon.

It provides a graphical interface for interacting with the GitCon backend, including GitHub repositories, issues, commits, and security scanning.

---

# Features

- GitHub repository management
- Issue management
- Commit browsing
- Secrets and dependency scanning, and scan history
- GitHub credential management
- JWT-based authentication
- Responsive dashboard UI

---

# Tech Stack

- React 19
- TypeScript
- Vite
- Redux Toolkit
- RTK Query
- React Router
- Chakra UI
- React Icons

---

# Project Structure

```text
Gitcon-UI/
│
├── public/
├── src/
├── Dockerfile
├── Dockerfile.dev
├── .dockerignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

---

# Environment Configuration

GitCon UI uses Vite environment variables for API configuration.

Only variables prefixed with `VITE_` are exposed to the frontend application.

---

## Local Development

Create:

```text
.env.development
```

```env
VITE_API_BASE_URL=/api
VITE_API_PROXY_TARGET=http://localhost:8080
```

The Vite development server proxies `/api` requests to the locally running Spring Boot backend.

---

## Docker Development

Docker Compose overrides the Vite proxy target:

```env
VITE_API_PROXY_TARGET=http://spring-server:8080
```

The development container also uses:

```env
CHOKIDAR_USEPOLLING=true
```

This helps Vite detect source-file changes when the project directory is mounted into the container.

---

## Production

Create:

```text
.env.production
```

```env
VITE_API_BASE_URL=/api
```

In production, the frontend is built using Vite and the generated static files are served by Nginx.

Nginx handles `/api` requests and forwards them to the Spring Boot backend.

---

# API Configuration

The application communicates with the backend through:

```text
/api
```

For example:

```text
/api/github/repos
/api/github/issues
/api/github/{owner}/{repo}/issues
/api/github/{owner}/{repo}/commits
/api/security/scans
/api/security/scans/{scanId}
```

The frontend does not directly communicate with GitHub, Gemini, OSV.dev or Maven Central.

Those integrations are handled by the GitCon backend.

---

# Running Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The application runs at:

```text
http://localhost:5173
```

The GitCon backend should be running at:

```text
http://localhost:8080
```

The Vite proxy forwards:

```text
/api/*
```

to:

```text
http://localhost:8080
```

---

# Docker Development

Docker development uses:

```text
Dockerfile.dev
```

The frontend runs using the Vite development server.

From the GitCon backend directory:

```bash
docker compose up --build
```

The application is available through Nginx at:

```text
http://localhost
```

The Vite development server is also exposed on:

```text
http://localhost:5173
```

### Docker Development Flow

```text
Browser
   │
   ▼
Nginx :80
   │
   ▼
Vite :5173
   │
   │ /api
   ▼
Spring Boot :8080
```

---

# Docker Production

Production uses:

```text
Dockerfile
```

The frontend is built using:

```bash
npm run build
```

The generated `dist` directory contains the production frontend assets.

These assets are served by Nginx.

From the GitCon backend directory:

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

The application is available at:

```text
http://localhost
```

### Production Flow

```text
Browser
   │
   ▼
Nginx :80
   │
   ├── /       → React static files
   │
   └── /api/* → Spring Boot :8080
```

---

# Authentication

GitCon UI uses JWT-based authentication.

The authentication token is stored in local storage using:

```text
gitcon_token
```

RTK Query automatically adds the token to authenticated requests:

```http
Authorization: Bearer <token>
```

---

# Redux and API Layer

GitCon UI uses Redux Toolkit and RTK Query for application state and API communication.

The API configuration uses:

```typescript
baseUrl: import.meta.env.VITE_API_BASE_URL;
```

API requests therefore remain environment-independent.

For example:

```text
/api/github/repos
```

works in:

- Local development
- Docker development
- Docker production

The environment determines how `/api` is routed.

---

# Vite Configuration

The Vite development server runs on:

```text
0.0.0.0:5173
```

The development proxy is configured for:

```text
/api
```

The target is controlled by:

```env
VITE_API_PROXY_TARGET
```

### Local

```env
VITE_API_PROXY_TARGET=http://localhost:8080
```

### Docker Development

```env
VITE_API_PROXY_TARGET=http://spring-server:8080
```

The Vite proxy is only used during development.

Production API routing is handled by Nginx.

---

# Available Scripts

## Development

```bash
npm run dev
```

Starts the Vite development server.

---

## Production Build

```bash
npm run build
```

Runs TypeScript compilation and creates the Vite production build.

---

## Lint

```bash
npm run lint
```

Runs ESLint.

---

## Test

```bash
npm test
```

Runs the Vitest suite. The tests render the real pages against a mocked API, so the backend is not needed.

GitHub Actions runs lint, tests and the production build on every push to `main` and on every pull request.

---

## Preview

```bash
npm run preview
```

Previews the production build locally.

---

# Docker Files

## Dockerfile.dev

Used for Docker development.

The development image:

1. Installs dependencies
2. Starts the Vite development server
3. Exposes port `5173`
4. Supports source-code changes during development

---

## Dockerfile

Used for Docker production.

The production image:

1. Installs dependencies
2. Builds the React application
3. Produces the `dist` directory
4. Provides the production frontend for Nginx

---

# Security

Do not store backend secrets in the frontend environment.

Never add values such as:

```text
GITHUB_TOKEN
GEMINI_API_KEY
JWT_SECRET
GITHUB_ENCRYPTION_KEY
```

to frontend `VITE_*` variables.

Vite exposes `VITE_*` variables to the client-side application.

Only public frontend configuration should be stored in these variables.

---

# Backend

GitCon UI requires the GitCon Spring Boot backend.

The backend repository is located at:

```text
../Gitcon/
```

See the backend README for:

- Backend setup
- PostgreSQL setup
- Docker configuration
- Nginx configuration
- API documentation
- Production deployment
