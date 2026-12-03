# GITS Book Catalog — Backend API

RESTful API service for managing a digital publishing catalog of **Books**, **Authors**, and **Publishers**, built with **Express.js**, **TypeScript**, **Prisma ORM**, and **PostgreSQL**.

## Tech Stack

- **Runtime & Language:** Node.js 22+, TypeScript 5
- **Web Framework:** Express.js 4
- **Database & ORM:** PostgreSQL 16 + Prisma ORM 6
- **Authentication & Security:** JSON Web Token (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`
- **Validation:** Zod (`body`, `query`, and `params`)
- **File Upload:** Multer (`multipart/form-data` image uploads)
- **API Documentation:** Swagger UI (`swagger-ui-express`) & Postman Collection v2.1
- **Testing:** Vitest + Supertest

## Key Features

- **JWT Authentication & Token Revocation:** Supports `register`, `login`, `logout`, and `me`. Logging out stores the token's `jti` in PostgreSQL (`revoked_tokens`) so revoked tokens are immediately rejected (`401 TOKEN_REVOKED`).
- **Role-Ready User Model:** Every user includes `role` (`USER` | `ADMIN`, default `USER`) in the database and JWT payload for future RBAC expansion. All authenticated users currently have full CRUD access.
- **Soft Delete & Restore:** `Author`, `Publisher`, and `Book` use `deletedAt` timestamps. List and detail queries automatically filter `deletedAt: null`. Deleting an Author or Publisher that still has active books returns `409 Conflict`. Records can be restored via `PATCH /:id/restore`.
- **Dual Book Cover Support:** Accepts either uploaded cover image files (`POST /api/v1/uploads/cover`, served statically under `/uploads/covers/*`) or external `http://` / `https://` image URLs.
- **Pagination, Filtering & Sorting:** Consistent query parameters (`page`, `limit`, `search`, `sortBy`, `sortOrder`, plus entity-specific filters like `authorId`, `publisherId`, `publishedYear`, and `nationality`).
- **Consistent JSON Format & Error Handling:** Unified `{ success, message, data, meta? }` and `{ success: false, message, errorCode, errors? }` responses across Zod, Multer, Prisma (`P2002`, `P2025`, `P2003`), and `AppError`.

## Project Structure

```text
gits-book-backend/
├── prisma/
│   ├── migrations/
│   │   ├── migration_lock.toml
│   │   └── 20261204000000_init/
│   │       └── migration.sql
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── config/
│   │   ├── env.ts                  # Zod-validated environment variables
│   │   ├── prisma.ts               # Singleton PrismaClient
│   │   └── swagger.ts              # OpenAPI 3.0.3 specification
│   ├── middlewares/
│   │   ├── auth.middleware.ts      # Bearer JWT verification + RevokedToken check
│   │   ├── error.middleware.ts     # Global error & 404 handlers
│   │   ├── upload.middleware.ts    # Multer disk storage for cover images
│   │   └── validate.middleware.ts  # Zod request validator
│   ├── modules/
│   │   ├── auth/                   # Register, login, logout, me
│   │   ├── authors/                # Authors CRUD + soft delete & restore
│   │   ├── books/                  # Books CRUD + soft delete & restore
│   │   ├── dashboard/              # Catalog overview statistics
│   │   ├── publishers/             # Publishers CRUD + soft delete & restore
│   │   └── uploads/                # Book cover image upload endpoint
│   ├── routes/
│   │   └── index.ts                # /api/v1 router
│   ├── types/
│   │   └── express.d.ts            # Express Request.user augmentation
│   ├── utils/
│   │   ├── appError.ts
│   │   ├── jwt.ts
│   │   ├── pagination.ts
│   │   └── response.ts
│   ├── app.ts
│   └── server.ts
├── tests/
│   ├── api.test.ts
│   ├── jwt.test.ts
│   └── pagination.test.ts
├── uploads/
│   └── covers/.gitkeep
├── .env.example
├── Dockerfile
├── package.json
├── postman_collection.json
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

## Database Entities & Relationships

- **`User`** (`users`): `id`, `name`, `email` (unique), `password` (bcrypt), `role` (`USER` | `ADMIN`), `createdAt`, `updatedAt`
- **`RevokedToken`** (`revoked_tokens`): `id`, `jti` (unique), `expiresAt`, `createdAt`
- **`Author`** (`authors`): `id`, `name`, `bio?`, `nationality?`, `birthDate?`, `deletedAt?`, `createdAt`, `updatedAt` — **1 Author has many Books** (`1:N`)
- **`Publisher`** (`publishers`): `id`, `name`, `address?`, `website?`, `email?`, `deletedAt?`, `createdAt`, `updatedAt` — **1 Publisher has many Books** (`1:N`)
- **`Book`** (`books`): `id`, `title`, `isbn`, `publishedYear`, `description?`, `pages?`, `coverUrl?`, `authorId` (FK, `onDelete: Restrict`), `publisherId` (FK, `onDelete: Restrict`), `deletedAt?`, `createdAt`, `updatedAt`

## Prerequisites

- **Node.js** >= 20 (tested on Node 22 / 24)
- **PostgreSQL** >= 14 (or Docker to run Postgres via the root `docker-compose.yml`)

## Environment Variables

Copy `.env.example` to `.env` before running locally:

```bash
cp .env.example .env
```

| Variable | Description | Default / Example |
| --- | --- | --- |
| `PORT` | HTTP server port | `4000` |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | `development` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/gits_books?schema=public` |
| `JWT_SECRET` | Secret key used to sign JWT tokens (min 16 chars) | `change-me-to-a-strong-random-secret-key-min-32-chars` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `1d` |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated | `http://localhost:3000` |
| `UPLOAD_MAX_SIZE_MB` | Maximum book cover upload size in MB | `5` |

## Local Setup & Run Instructions

1. **Ensure PostgreSQL is running** (e.g., from the repository root):
   ```bash
   docker compose up -d postgres
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Generate Prisma Client:**
   ```bash
   npx prisma generate
   ```

4. **Apply database migrations:**
   ```bash
   npx prisma migrate deploy
   ```

5. **Seed demo data** (2 users, 6 authors, 5 publishers, 18 books — idempotent):
   ```bash
   npm run prisma:seed
   ```

6. **Start the development server:**
   ```bash
   npm run dev
   ```

The API will run at `http://localhost:4000`.

## Seeded Demo Credentials

| Role | Email | Password |
| --- | --- | --- |
| `ADMIN` | `admin@gitsbooks.com` | `Password123!` |
| `USER` | `editor@gitsbooks.com` | `Password123!` |

## API Endpoints Reference

All `/api/v1/*` endpoints except `/api/v1/auth/register` and `/api/v1/auth/login` require the `Authorization: Bearer <token>` header.

| Group | Method | Endpoint | Description |
| --- | --- | --- | --- |
| **Health** | `GET` | `/health` | Service health check |
| **Docs** | `GET` | `/api-docs` | Interactive Swagger UI |
| **Docs** | `GET` | `/api-docs.json` | Raw OpenAPI 3.0.3 JSON spec |
| **Auth** | `POST` | `/api/v1/auth/register` | Register a new user (`role: USER`) |
| **Auth** | `POST` | `/api/v1/auth/login` | Authenticate user and receive JWT |
| **Auth** | `POST` | `/api/v1/auth/logout` | Revoke active JWT token (`RevokedToken`) |
| **Auth** | `GET` | `/api/v1/auth/me` | Get authenticated user profile |
| **Stats** | `GET` | `/api/v1/stats` | Active counts (`books`, `authors`, `publishers`) & 5 recent books |
| **Uploads** | `POST` | `/api/v1/uploads/cover` | Upload cover image (`multipart/form-data`, field `file`) |
| **Authors** | `GET` | `/api/v1/authors` | List active authors (`page`, `limit`, `search`, `nationality`, `sortBy`, `sortOrder`) |
| **Authors** | `GET` | `/api/v1/authors/:id` | Get author detail + active books |
| **Authors** | `POST` | `/api/v1/authors` | Create author |
| **Authors** | `PUT` | `/api/v1/authors/:id` | Update author |
| **Authors** | `DELETE` | `/api/v1/authors/:id` | Soft-delete author (returns `409` if active books exist) |
| **Authors** | `PATCH` | `/api/v1/authors/:id/restore` | Restore soft-deleted author |
| **Publishers** | `GET` | `/api/v1/publishers` | List active publishers (`page`, `limit`, `search`, `sortBy`, `sortOrder`) |
| **Publishers** | `GET` | `/api/v1/publishers/:id` | Get publisher detail + active books |
| **Publishers** | `POST` | `/api/v1/publishers` | Create publisher |
| **Publishers** | `PUT` | `/api/v1/publishers/:id` | Update publisher |
| **Publishers** | `DELETE` | `/api/v1/publishers/:id` | Soft-delete publisher (returns `409` if active books exist) |
| **Publishers** | `PATCH` | `/api/v1/publishers/:id/restore` | Restore soft-deleted publisher |
| **Books** | `GET` | `/api/v1/books` | List active books (`page`, `limit`, `search`, `authorId`, `publisherId`, `publishedYear`, `sortBy`, `sortOrder`) |
| **Books** | `GET` | `/api/v1/books/:id` | Get book detail with `author` & `publisher` |
| **Books** | `POST` | `/api/v1/books` | Create book (`coverUrl` accepts external URL or `/uploads/covers/...`) |
| **Books** | `PUT` | `/api/v1/books/:id` | Update book |
| **Books** | `DELETE` | `/api/v1/books/:id` | Soft-delete book |
| **Books** | `PATCH` | `/api/v1/books/:id/restore` | Restore soft-deleted book |

### Standard Response Formats

**Success:**
```json
{
  "success": true,
  "message": "Books retrieved successfully",
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 18,
    "totalPages": 2,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errorCode": "VALIDATION_ERROR",
  "errors": [
    { "field": "isbn", "message": "ISBN must be at least 5 characters" }
  ]
}
```

## API Documentation (Swagger & Postman)

- **Swagger UI:** Open `http://localhost:4000/api-docs` while the server is running.
- **Postman Collection:** Import [postman_collection.json](./postman_collection.json) into Postman. Running **Login** or **Register** automatically saves the JWT to the `token` collection variable.

## Testing & Build

```bash
# Typecheck
npm run typecheck

# Run unit & integration tests (Vitest + Supertest with mocked Prisma)
npm test

# Build production JavaScript to dist/
npm run build
```

## Docker (Standalone)

```bash
docker build -t gits-book-backend .
docker run --rm -p 4000:4000 --env-file .env gits-book-backend
```

For full-stack setup including PostgreSQL and the Next.js frontend, use `docker compose up --build` from the parent root directory.

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `tsx watch src/server.ts` | Start dev server with hot reload |
| `build` | `tsc` | Compile TypeScript into `dist/` |
| `start` | `node dist/server.js` | Run compiled production build |
| `typecheck` | `tsc --noEmit` | Run TypeScript type check |
| `test` | `vitest run` | Run Vitest test suite |
| `prisma:generate` | `prisma generate` | Generate Prisma Client |
| `prisma:migrate` | `prisma migrate dev` | Create/apply dev migrations |
| `prisma:deploy` | `prisma migrate deploy` | Apply pending migrations |
| `prisma:seed` | `tsx prisma/seed.ts` | Seed initial demo data |
# gits-book-backend
