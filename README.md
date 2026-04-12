# Music API

A production-grade REST API for managing artists, albums, songs, and genres. Built with Express 5, TypeScript, and Prisma on PostgreSQL. Designed as a portfolio project covering the patterns you'd expect in a real production API: layered architecture, JWT auth, input validation, pagination, rate limiting, integration tests, CI, and Docker.

## Live demo

- **API base URL:** https://music-api-production-803d.up.railway.app/api
- **Interactive docs (Swagger UI):** https://music-api-production-803d.up.railway.app/api/docs
- **Health check:** https://music-api-production-803d.up.railway.app/api/health

The Swagger UI is the easiest way to explore the API. You can try any endpoint directly in the browser, and use the **Authorize** button at the top right to paste a JWT for protected routes.

## Tech stack

- **Runtime:** Node.js 22
- **Framework:** Express 5
- **Language:** TypeScript (strict mode)
- **ORM:** Prisma 7
- **Database:** PostgreSQL 16
- **Auth:** JWT (access + refresh tokens), bcrypt password hashing
- **Validation:** Zod schemas with reusable middleware
- **Testing:** Vitest + Supertest against a real test database (not mocks)
- **Docs:** Swagger UI via `swagger-jsdoc` + `swagger-ui-express`
- **Security:** Helmet, CORS, rate limiting (`express-rate-limit`)
- **Logging:** Morgan (dev format)
- **Containerisation:** Docker + docker-compose
- **CI:** GitHub Actions (lint, typecheck, tests against a throwaway Postgres service container)
- **Hosting:** Railway

## Architecture

The project follows a strict `Route → Controller → Service → Database` layering. Each layer only knows about the one below it, and the service layer has zero knowledge of Express. Services deal purely in data in, data out. This makes them easy to test in isolation and gives a clean seam if the HTTP layer ever needs to be swapped.

```mermaid
flowchart TD
    Client[Client] -->|HTTP| Middleware

    subgraph Express[Express app]
        Middleware[helmet, cors, json,<br/>rate limit, morgan] --> Routes
        Routes[Routes] -->|authenticate + validate| Controllers
        Controllers -->|data in, data out| Services
        ErrorHandler[Error handler<br/>ZodError, AppError, 500]
    end

    Services -->|Prisma Client| DB[(PostgreSQL)]
    Controllers -.->|next error| ErrorHandler
    ErrorHandler -->|JSON response| Client
```

**Layers at a glance:**

| Layer | Knows about | Does NOT know about |
|---|---|---|
| Route | URL paths, HTTP methods, middleware, controller | Business logic, database |
| Controller | req/res, service functions, HTTP status codes | Database, Prisma |
| Service | Domain types, Prisma client | Express, req, res, HTTP |

## Features

- **CRUD** for four resources: artists, albums, songs, genres
- **JWT authentication** with access (15 min) and refresh (7 day) tokens
- **Protected write routes** (POST, PUT, DELETE). GETs are public
- **Zod input validation** on every create/update route, with 400 responses containing structured error details
- **Pagination, filtering, and sorting** on all list endpoints (e.g. `GET /api/songs?page=1&limit=20&sort=title&genre=<id>`)
- **Rate limiting**: 100 req / 15 min globally, 10 req / 15 min on auth routes (brute-force protection)
- **Centralised error handling** via a typed `AppError` class and a single error-handling middleware
- **Request logging** with Morgan
- **404 catch-all** for unmatched routes
- **Swagger / OpenAPI 3.0 docs** at `/api/docs` with Bearer auth support
- **57 integration tests** across all resources, hitting a real test database

## Getting started

### Prerequisites

- Node.js 22+
- PostgreSQL 16 (or Docker, see below)

### Local setup

```bash
# clone and install
git clone https://github.com/bradflavel/music-api.git
cd music-api
npm install

# create your .env from the example and fill in real values
cp .env.example .env

# generate the prisma client and apply migrations
npx prisma generate
npx prisma migrate dev

# start the dev server with hot reload
npm run dev
```

The API will be running at `http://localhost:3000`. Try it:

```bash
curl http://localhost:3000/api/health
# => {"status":"ok"}
```

Then open `http://localhost:3000/api/docs` for the Swagger UI.

### Environment variables

See [.env.example](.env.example) for the required variables:

| Variable | Description |
|---|---|
| `PORT` | Port to listen on (defaults to 3000) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for signing access tokens (32+ random chars) |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens (different random string) |

Generate secrets with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Docker

The project ships with a multi-stage `Dockerfile` and a `docker-compose.yml` that spins up the API, Postgres, and Redis together.

```bash
docker compose up --build
```

That's it. The API is at `http://localhost:3000`, Postgres is at `localhost:5433`, and Redis is at `localhost:6379`. Migrations run automatically on container start.

Redis is defined in compose but not wired into the app yet. It's there to show where it fits when the in-memory rate limiter gets swapped for `rate-limit-redis` to support multiple instances.

## Running tests

Tests hit a real test database (not mocks) and exercise the full HTTP stack via Supertest.

```bash
# create the test database first
createdb music_api_test

# copy the test env template and fill in real values
cp .env.test.example .env.test

# apply migrations to the test database
DATABASE_URL="postgresql://..." npx prisma migrate deploy

# run the suite
npm test
```

57 tests across 5 files, all green:

```
Test Files  5 passed (5)
     Tests  57 passed (57)
```

## API quick reference

Full interactive docs are at `/api/docs`. A few common operations:

```bash
# register
curl -X POST https://music-api-production-803d.up.railway.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"me@example.com","password":"password123"}'

# login
curl -X POST https://music-api-production-803d.up.railway.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"me@example.com","password":"password123"}'

# list artists (public)
curl https://music-api-production-803d.up.railway.app/api/artists

# create an artist (needs auth)
curl -X POST https://music-api-production-803d.up.railway.app/api/artists \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <accessToken>" \
  -d '{"name":"Miles Davis","country":"US"}'
```

## Project structure

```
src/
├── server.ts           # entry point, calls app.listen
├── app.ts              # express app factory (no listen, testable)
├── config/
│   ├── env.ts          # env validation, typed config export
│   ├── db.ts           # prisma client singleton
│   └── swagger.ts      # openapi spec
├── routes/             # route definitions with middleware wiring
├── controllers/        # thin HTTP layer, calls services
├── services/           # business logic, Express-free
├── middleware/         # validate, authenticate, errorHandler, rateLimiter
├── schemas/            # Zod schemas for all create/update bodies
├── utils/              # AppError, pagination helper
└── types/              # express.d.ts for req.user augmentation

tests/                  # integration tests via supertest
prisma/
├── schema.prisma       # data model
└── migrations/         # migration history
```

## What I'd add next

- **Redis caching** for frequently-hit GET endpoints
- **`rate-limit-redis` store** so rate limits work across multiple instances
- **Role-based access control** (currently any authenticated user can write)
- **OAuth providers** (Google, GitHub) on top of the existing JWT flow
- **Observability** with structured logs, Sentry for errors, OpenTelemetry traces
- **Webhooks** for external consumers to subscribe to resource changes
