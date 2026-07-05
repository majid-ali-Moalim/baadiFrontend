# Baadi Backend (Node.js + Express + MySQL)

A backend scaffold aligned to the existing frontend API usage. Provides both versioned routes under `/api/v1` and legacy compatibility routes for current frontend calls.

## Features

- Express server with Helmet, CORS, JSON body parsing
- MySQL connection via mysql2 with pooled queries
- JWT auth middleware
- Standard JSON response envelope
- Versioned routes `/api/v1/*` matching `src/constants/api.ts` and `src/services/apiService.ts`
- Legacy routes matching `src/services/api.ts` (e.g., `/api/Posts`, `/User`, `/Reports`)
- Migration script and initial SQL schema

## Quick Start

1. Copy env and edit values

```
cp .env.example .env
# On Windows PowerShell:
# Copy-Item .env.example .env
```

2. Install dependencies

```
npm install
```

3. Create database and apply migrations

```
npm run migrate
```

4. Start server (default port 5250)

```
npm run dev
# or
npm start
```

Health check: http://localhost:5250/health

## Configuration

Environment variables (see `.env.example`):
- PORT: Server port (default 5250)
- DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_CONN_LIMIT
- JWT_SECRET, JWT_EXPIRES_IN
- REFRESH_TOKEN_SECRET, REFRESH_TOKEN_EXPIRES_IN

## API Overview

Versioned base: `/api/v1`
- Auth: `/Auth/login`, `/Auth/register`, `/Auth/logout`, `/Auth/refresh-token`, `/Auth/verify-email`, `/Auth/forgot-password`, `/Auth/reset-password`, `/Auth/me`
- Posts: `/posts`, `/posts/all`, `/posts/lost`, `/posts/user/:username`, `/posts/:id`
- Actions: `/actions/:id/like`, `/actions/:id/request`, `/actions/:id/comments`
- Reports: `/reports`, `/reports/:id`
- User: `/User/:id`, `/User/update/:id`, `/User/change-password/:id`

Legacy base: `/`
- Posts: `/api/Posts/*` (create/all/lost/user/:username/:id, like, request, comments)
- User: `/User/*`
- Reports: `/Reports/*`

Note: Controllers are stubbed and return mock data; replace with real DB queries in `src/controllers/*` and use `src/config/db.js` for queries.

## Project Structure

```
backend/
  src/
    config/db.js
    middleware/auth.js
    utils/response.js
    controllers/
      authController.js
      postsController.js
      actionsController.js
      reportsController.js
      userController.js
    routes/
      v1/
        index.js
        auth.js
        posts.js
        actions.js
        reports.js
        user.js
      legacy/
        index.js
    migrations/
      0001_init.sql
    index.js
  scripts/
    migrate.js
  .env.example
  package.json
  README.md
```

## Next Steps

- Replace stubbed controller logic with real SQL queries using `db.query` from `src/config/db.js`
- Add validation, error codes, and logging
- Consider file storage for images (S3/Cloudinary/local) and update `multer` usage accordingly
- Add rate limiting if needed
