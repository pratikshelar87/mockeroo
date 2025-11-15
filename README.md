# Mockeroo

A full-stack mock API builder that ingests OpenAPI specifications and lets small teams stand up configurable mock endpoints in minutes. The monorepo ships a TypeScript Express backend, Prisma + SQLite storage, and a Next.js dashboard for managing projects and mock APIs.

## Repository structure

```
apps/
  backend/      # Express + Prisma API server and mock runtime
  frontend/     # Next.js dashboard
packages/
  shared/       # Shared TypeScript types
```

## Getting started

1. Install dependencies:

   ```bash
   cd apps/backend && npm install
   cd ../frontend && npm install
   cd ../../packages/shared && npm install
   ```

2. Generate the Prisma client and run migrations:

   ```bash
   cd apps/backend
   npx prisma generate
   npx prisma migrate dev --name init
   ```

3. Start the backend server:

   ```bash
   npm run dev
   ```

4. Start the frontend dashboard in another terminal:

   ```bash
   cd apps/frontend
   npm run dev
   ```

The dashboard expects the backend at `http://localhost:4000`. Configure `NEXT_PUBLIC_API_BASE_URL` if you change ports.

## Docker

Build and run both services with Docker Compose:

```bash
docker-compose up --build
```

The backend will listen on `localhost:4000` and the frontend on `localhost:3000`.
