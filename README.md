# RealWorldAPIs built by "Lucas Ong with Felis Max"

### A Modular REST API Backend Built with NestJS, TypeScript & PostgreSQL

<p align="center">
  <img src="https://nestjs.com/img/logo-small.svg" width="85" alt="NestJS" />
</p>

<p align="center">
  <strong>A structured backend API for a modern content publishing platform.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeORM-ORM-FE0803" />
  <img src="https://img.shields.io/badge/OpenAPI-Swagger-85EA2D?logo=swagger&logoColor=black" />
  <img src="https://img.shields.io/badge/Testing-Jest-C21325?logo=jest&logoColor=white" />
</p>

---

## Overview

**RealWorldAPIs** is a modular REST API backend developed with NestJS and TypeScript, designed to power a content publishing platform.

The application provides backend functionality for user accounts, authentication, article management, comments, social interactions, and administrative moderation.

Built around NestJS feature modules and PostgreSQL persistence through TypeORM, the project demonstrates practical backend engineering concepts, including API design, authentication, data relationships, request validation, and access control.

The API follows a RealWorld/Conduit-style resource structure, using consistent response envelopes such as `user`, `article`, `articles`, `comment`, and `profile`.

> This documentation describes the functionality and configuration found in the repository source. Production readiness and complete endpoint test coverage are not claimed.

## Key Features

### Authentication & User Management
- User registration and login.
- JWT-based authentication.
- Password hashing with bcrypt.
- Current-user profile retrieval and updates.
- Unique email and username validation.
- Account blocking checks during login and article creation.

### Article Management
- Create, read, update, and delete articles.
- Automatic URL-friendly slug generation.
- Article filtering by tag, author, and favorited username.
- Pagination using `limit` and `offset`.
- Personalized article feed based on followed users.
- Article tags and favorite counts.
- Author-based access control for article modifications.

### Social Features
- Comment creation, retrieval, and deletion.
- User profile retrieval.
- Follow and unfollow functionality.
- Favorite and unfavorite articles.
- Follow relationship tracking.

### Administration
- Dashboard statistics.
- Article search and filtering.
- Article moderation and visibility management.
- Article deletion.
- User listing.
- User blocking and unblocking.
- JWT authentication and administrator-role protection.

### Developer Infrastructure
- PostgreSQL database integration.
- TypeORM entity management.
- Swagger / OpenAPI documentation.
- Global request validation.
- Helmet security middleware.
- CORS configuration.
- Request throttling configuration.
- Jest and Supertest testing infrastructure.
- Oxlint and Prettier tooling.

---

## Technology Stack

| Category | Technology |
|---|---|
| Runtime | Node.js |
| Backend Framework | NestJS 12 |
| Language | TypeScript 6 |
| HTTP Platform | Express |
| Database | PostgreSQL |
| ORM | TypeORM |
| Authentication | JWT |
| Password Hashing | bcrypt |
| Validation | class-validator |
| Transformation | class-transformer |
| API Documentation | NestJS Swagger |
| Security Headers | Helmet |
| Rate Limiting | NestJS Throttler |
| Configuration | NestJS Config |
| Testing | Jest, Supertest |
| Linting | Oxlint |
| Formatting | Prettier |

---

## System Architecture

The project follows a modular NestJS architecture that separates application responsibilities into independent feature modules.

```text
                   CLIENT APPLICATION
                           |
                           v
                     HTTP REQUEST
                           |
                           v
                    NESTJS / EXPRESS
                           |
             +-------------+-------------+
             |             |             |
             v             v             v
          Helmet          CORS       Validation
             |             |             |
             +-------------+-------------+
                           |
                           v
                      CONTROLLERS
                           |
              +------------+------------+
              |                         |
              v                         v
          JWT GUARD                 ADMIN GUARD
              |                         |
              +------------+------------+
                           |
                           v
                        SERVICES
                           |
                           v
                   TYPEORM REPOSITORIES
                           |
                           v
                      POSTGRESQL
```

### Modular Project Structure

```text
src/
├── admin/
│   ├── admin.controller.ts
│   ├── admin.guard.ts
│   ├── admin.service.ts
│   └── admin.module.ts
│
├── articles/
│   ├── dto/
│   ├── article.entity.ts
│   ├── articles.controller.ts
│   ├── articles.service.ts
│   └── articles.module.ts
│
├── auth/
│   └── jwt-auth.guard.ts
│
├── comments/
│   ├── dto/
│   ├── comment.entity.ts
│   ├── comments.controller.ts
│   ├── comments.service.ts
│   └── comments.module.ts
│
├── favorites/
│   ├── favorite.entity.ts
│   ├── favorites.controller.ts
│   ├── favorites.service.ts
│   └── favorites.module.ts
│
├── profiles/
│   ├── follow.entity.ts
│   ├── profiles.controller.ts
│   ├── profiles.service.ts
│   └── profiles.module.ts
│
├── tags/
│   ├── tags.controller.ts
│   ├── tags.service.ts
│   └── tags.module.ts
│
├── users/
│   ├── dto/
│   ├── user.entity.ts
│   ├── users.controller.ts
│   ├── user.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
│
├── app.module.ts
├── app.controller.ts
├── app.service.ts
└── main.ts
```

---

## API Reference

Interactive API documentation is generated using NestJS Swagger.

**Swagger UI**

```text
http://localhost:3000/api
```

The application registers its REST endpoints at the root path. `/api` is the Swagger UI location, not a global API route prefix.

### 1. Authentication & User Management

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/users/signup` | Register a new account | Public |
| POST | `/users/login` | Authenticate and receive JWT | Public |
| GET | `/user` | Retrieve current user | JWT |
| PUT | `/user` | Update current user | JWT |

### 2. Article Management

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/articles` | Retrieve and filter articles | Public |
| GET | `/articles/tags` | Retrieve unique article tags | Public |
| GET | `/articles/feed` | Retrieve followed users' articles | JWT |
| GET | `/articles/:slug` | Retrieve article details | Public |
| POST | `/articles` | Create a new article | JWT |
| PUT | `/articles/:slug` | Update an owned article | JWT + Owner |
| DELETE | `/articles/:slug` | Delete an owned article | JWT + Owner |

#### Article Filtering

The article listing endpoint supports:

| Parameter | Description |
|---|---|
| `tag` | Filter by article tag |
| `author` | Filter by author username |
| `favorited` | Filter by the username who favorited articles |
| `limit` | Maximum number of returned records |
| `offset` | Number of records to skip |

Example:

```http
GET /articles?tag=nestjs&limit=10&offset=0
```

### 3. Comments

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/articles/:slug/comments` | Retrieve article comments | Public |
| POST | `/articles/:slug/comments` | Create a comment | JWT |
| DELETE | `/articles/:slug/comments/:id` | Delete an owned comment | JWT + Owner |

### 4. Favorites

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/articles/:slug/favorite` | Favorite an article | JWT |
| DELETE | `/articles/:slug/favorite` | Remove an article favorite | JWT |

### 5. Profiles & Social Relationships

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/profiles/:username` | Retrieve user profile | Public |
| POST | `/profiles/:username/follow` | Follow a user | JWT |
| DELETE | `/profiles/:username/follow` | Unfollow a user | JWT |

### 6. Tags

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/tags` | Retrieve unique article tags | Public |

The project also exposes `/articles/tags` with the same general tag retrieval functionality.

### 7. Administration

All administrative endpoints require JWT authentication and an administrator role.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/stats` | Dashboard statistics |
| GET | `/admin/articles` | Search and filter articles |
| PUT | `/admin/articles/:id/hide` | Hide an article |
| PUT | `/admin/articles/:id/publish` | Publish an article |
| DELETE | `/admin/articles/:id` | Delete an article |
| GET | `/admin/users` | Retrieve users |
| PUT | `/admin/users/:id/block` | Block a user |
| PUT | `/admin/users/:id/unblock` | Unblock a user |

Supported administrative article query parameters:

- `search`
- `status`
- `limit`
- `offset`

The status filter supports `hidden` and `published`.

---

## Authentication

Protected endpoints use JWT authentication through the `Authorization` header.

Supported formats:

```http
Authorization: Bearer YOUR_JWT
```

or

```http
Authorization: Token YOUR_JWT
```

### Registration Example

```http
POST /users/signup
Content-Type: application/json
```

```json
{
  "username": "jane_doe",
  "email": "jane@example.com",
  "password": "ReplaceWithAStrongPassword"
}
```

### Login Example

```http
POST /users/login
Content-Type: application/json
```

```json
{
  "email": "jane@example.com",
  "password": "ReplaceWithAStrongPassword"
}
```

### Authenticated Request Example

```bash
curl http://localhost:3000/user \
  -H "Authorization: Bearer YOUR_JWT"
```

Registration and login return a user response containing the authentication token.

**Security note:** Never expose real JWT tokens, passwords, or production credentials in source code or public documentation.

---

## Database Design

The application currently defines five primary TypeORM entities.

| Entity | Database Table | Responsibility |
|---|---|---|
| User | `users` | Account, profile, role and status |
| Article | `articles` | Article content and metadata |
| Comment | `comments` | Article comments and authors |
| Favorite | `favorites` | User-to-article favorites |
| Follow | `follows` | User follow relationships |

### Entity Relationships

- A user can create multiple articles.
- A user can write multiple comments.
- An article can contain multiple comments.
- Users can favorite multiple articles.
- Users can follow other users.
- Articles contain tag lists and visibility information.

The actual entity definitions are the source of truth for the current database schema. A separate ER diagram and migration history are not included in the uploaded source.

---

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/nightowl0487-a11y/RealWorldAPIs.git

cd RealWorldAPIs
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

```dotenv
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_database_password
DB_NAME=realworld_apis

JWT_SECRET=replace_with_a_long_random_secret
```

Configure these values according to your PostgreSQL environment.

Use a strong, unique JWT secret. Never commit your `.env` file to the repository.

### 4. Start Development Server

```bash
npm run start:dev
```

The current application bootstrap listens on:

```text
http://localhost:3000
```

### 5. Access Swagger Documentation

```text
http://localhost:3000/api
```

### 6. Build for Production

```bash
npm run build
```

### 7. Run Production Build

```bash
npm run start:prod
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run start` | Start the application |
| `npm run start:dev` | Development mode with watch |
| `npm run start:debug` | Debug mode |
| `npm run build` | Compile the application |
| `npm run start:prod` | Run the compiled application |
| `npm run test` | Execute unit tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:cov` | Generate test coverage |
| `npm run test:e2e` | Execute end-to-end tests |
| `npm run lint` | Run Oxlint |
| `npm run format` | Format source and test files |

These commands are defined in the repository's `package.json`. Their presence does not imply that every test currently passes.

---

## Security & Reliability

The current implementation includes several security-related mechanisms:

- JWT-based route protection.
- Administrator-role authorization.
- bcrypt password hashing.
- Global request validation.
- Helmet security headers.
- CORS allowlist configuration.
- Request throttling configuration.
- Ownership checks for article and comment modifications.
- Blocked-account checks during login and article creation.

These mechanisms provide a foundation for backend security. They should not be interpreted as a completed security audit or a guarantee of production readiness.

---

## Known Limitations & Production Checklist

The following improvements were identified during source-code review.

They are documented transparently as part of the project's engineering roadmap.

- [ ] Replace TypeORM `synchronize: true` with database migrations before production deployment.
- [ ] Remove hard-coded fallback JWT secrets and require a properly configured `JWT_SECRET`.
- [ ] Replace automatic administrator assignment during first registration with a secure admin provisioning process.
- [ ] Improve global exception handling to return appropriate HTTP status codes and safe error messages.
- [ ] Move CORS origins into environment-specific configuration.
- [ ] Apply consistent authentication and blocked-account checks across protected endpoints.
- [ ] Expand authorization tests for ownership and administrative permissions.
- [ ] Expand unit and integration test coverage.
- [ ] Validate and limit pagination parameters.
- [ ] Standardize API response and error contracts.
- [ ] Review database constraints and relationship behavior.
- [ ] Add production health checks, logging and monitoring.

---

## Testing

The project includes Jest and Supertest infrastructure.

Run the configured tests:

```bash
npm run test
```

```bash
npm run test:e2e
```

```bash
npm run test:cov
```

The uploaded source currently contains basic root-controller and root-route tests. Comprehensive endpoint-level tests for all account, article, comment, profile, favorite and administrative workflows remain an area for improvement.

Actual test results should be verified in the execution environment before publishing coverage or passing-test claims.

---

## Roadmap

- [ ] Expand API-level unit and integration tests.
- [ ] Introduce a database migration workflow.
- [ ] Improve DTO validation and response consistency.
- [ ] Add pagination limits and query validation.
- [ ] Implement production configuration validation.
- [ ] Introduce automated CI workflows.
- [ ] Add health checks and operational monitoring.
- [ ] Document the complete database ER diagram.
- [ ] Publish verified API request and response examples.

---

## Contributing

Contributions, bug reports and technical suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement a focused change.
4. Add or update relevant tests.
5. Run lint, build and applicable tests.
6. Submit a pull request with a clear explanation.

---

## Author

**Lucas Ong**

Backend & Full-Stack Developer

GitHub: [@nightowl0487-a11y](https://github.com/nightowl0487-a11y)

Project Repository:

[RealWorldAPIs](https://github.com/nightowl0487-a11y/RealWorldAPIs)

---

<p align="center">
  <strong>RealWorldAPIs</strong>
  <br />
  Modular backend engineering with NestJS and TypeScript.
</p>
