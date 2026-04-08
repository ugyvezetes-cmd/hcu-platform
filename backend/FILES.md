# HCU Platform Backend - Complete File Structure

## Core Configuration Files

### Root Configuration
- **package.json** - NPM dependencies and scripts
- **tsconfig.json** - TypeScript compiler configuration with strict mode and path aliases
- **nest-cli.json** - NestJS CLI configuration with Swagger plugin
- **jest.config.js** - Jest testing configuration
- **.eslintrc.js** - ESLint rules and configuration
- **.prettierrc** - Code formatting rules
- **.env.example** - Template for environment variables
- **.gitignore** - Git ignore patterns
- **.dockerignore** - Docker build ignore patterns

### Docker & Deployment
- **Dockerfile** - Multi-stage Docker build for development
- **Dockerfile.prod** - Optimized production Docker image
- **docker-compose.yml** - Local development environment (PostgreSQL + Redis + API)
- **docker-compose.prod.yml** - Production environment configuration
- **Makefile** - Convenient commands for development and deployment

### Documentation
- **SETUP.md** - Complete setup and deployment guide
- **FILES.md** - This file, documenting all project files

## Application Entry Point

### Main Application
- **src/main.ts** - Bootstrap entry point with:
  - Swagger/OpenAPI documentation setup
  - CORS configuration
  - Security middleware (Helmet, compression)
  - Global pipes (ValidationPipe with class-transformer)
  - Global exception filters
  - Global interceptors (Transform, AuditTrail)
  - API versioning (URI-based)

## Core Modules

### Application Module
- **src/app.module.ts** - Root module importing:
  - TypeORM database configuration
  - Redis/Bull queue configuration
  - Throttler (rate limiting) configuration
  - Auth module
  - Feature modules

## Configuration Files

### Config Directory (src/config/)
- **database.config.ts** - TypeORM PostgreSQL configuration
- **redis.config.ts** - Redis and Bull queue configuration
- **jwt.config.ts** - JWT token configuration (access + refresh)
- **app.config.ts** - General application configuration

## Authentication Module (src/auth/)

### Core Files
- **auth.module.ts** - Auth module with dependencies
- **auth.controller.ts** - Auth endpoints:
  - POST /auth/register
  - POST /auth/login
  - POST /auth/refresh
  - POST /auth/logout
  - GET /auth/me
- **auth.service.ts** - Authentication logic:
  - User registration with validation
  - Login with password verification
  - Token generation (access + refresh)
  - Token refresh with validation
  - User logout

### Entities (src/auth/entities/)
- **user.entity.ts** - User entity with:
  - UUID primary key
  - Email (unique constraint)
  - Password (hashed)
  - Role (enum: admin, project_developer, ekr_auditor, registry_operator, konyvvizsgalo, apportor)
  - Organization relationship
  - Active status
  - Email verification
  - Last login timestamp
  - Refresh token storage

- **organization.entity.ts** - Organization entity with:
  - UUID primary key
  - Name (unique)
  - Contact information
  - Business details (registration number, tax number)
  - Address
  - Verification status
  - User relationships
  - API key relationships

- **api-key.entity.ts** - API key entity with:
  - UUID primary key
  - Organization relationship
  - Key hash (unique)
  - Name and description
  - Scopes
  - Active status
  - Usage tracking
  - Expiration

### DTOs (src/auth/dto/)
- **login.dto.ts** - Login request DTO with:
  - Email validation
  - Password validation (min 8 chars)

- **register.dto.ts** - Registration DTO with:
  - Email validation
  - Strong password requirements (uppercase, lowercase, number, special char)
  - Optional name and phone
  - Role selection
  - Optional organization ID

- **auth-response.dto.ts** - Response DTOs:
  - AuthTokenDto (access + refresh tokens)
  - UserResponseDto (user information)
  - AuthResponseDto (combined response)
  - RefreshTokenResponseDto (token refresh response)

### Strategies (src/auth/strategies/)
- **jwt.strategy.ts** - Passport JWT strategy for bearer token authentication
- **api-key.strategy.ts** - Custom API key strategy

## Common/Shared Code (src/common/)

### Decorators (src/common/decorators/)
- **roles.decorator.ts** - @Roles(...) decorator for role-based access control
- **current-user.decorator.ts** - @CurrentUser() parameter decorator for accessing JWT payload
- **api-paginated.decorator.ts** - @ApiPaginated() Swagger decorator for paginated endpoints

### DTOs (src/common/dto/)
- **pagination.dto.ts** - Pagination query and response DTOs:
  - PaginationQueryDto (page, limit, sortBy, sortOrder)
  - PaginationMeta (metadata about pagination)
  - PaginatedResponseDto (paginated response wrapper)

- **api-response.dto.ts** - Standard API response wrappers:
  - ApiResponseDto (generic response)
  - SuccessResponseDto (success wrapper)
  - ErrorResponseDto (error wrapper)

### Filters (src/common/filters/)
- **http-exception.filter.ts** - Global HTTP exception handling with:
  - Structured error responses
  - Status code to error code mapping
  - Logging based on severity

- **typeorm-exception.filter.ts** - Database error handling with:
  - Unique constraint violation detection
  - Foreign key constraint handling
  - Not null constraint handling
  - String truncation detection

### Guards (src/common/guards/)
- **jwt-auth.guard.ts** - JWT bearer token authentication guard with:
  - Token expiration detection
  - Invalid token handling

- **roles.guard.ts** - Role-based access control guard with:
  - Reflector metadata reading
  - Role validation
  - Permission checking

- **api-key.guard.ts** - API key authentication guard with:
  - X-API-Key header extraction
  - Key validation

### Interceptors (src/common/interceptors/)
- **transform.interceptor.ts** - Response transformation interceptor that:
  - Wraps responses in standard format
  - Adds metadata (timestamp, path, method)
  - Skips file uploads and streaming

- **audit-trail.interceptor.ts** - Audit logging interceptor that:
  - Logs all mutations (POST, PUT, PATCH, DELETE)
  - Records user ID, action, result, duration
  - Captures IP address and user agent
  - Logs errors

### Pipes (src/common/pipes/)
- **parse-uuid.pipe.ts** - UUID validation pipe for path parameters

### Utilities (src/common/utils/)
- **hcu-serial.util.ts** - HCU serial number utilities:
  - Generation with validation
  - Parsing and validation
  - Sector description
  - Format: HU-HCU-[SECTOR]-[YEAR]-[PROJECT]-[VINTAGE]-[SERIAL]
  - Supported sectors: EE, RE, BU, WM, AG, TR

- **logger.util.ts** - Winston logger configuration:
  - Console output with colors
  - Daily rotating file logs in production
  - Structured JSON format

- **encryption.util.ts** - Encryption utilities:
  - AES-256-GCM encryption/decryption
  - Password hashing with PBKDF2
  - Token generation
  - Cryptographic helpers

- **pagination.util.ts** - Pagination helpers:
  - Offset calculation
  - Pagination response creation
  - Parameter validation

## Feature Modules (src/modules/)

### Placeholder Modules
- **projects/projects.module.ts** - Projects module (scaffold)
- **credits/credits.module.ts** - Credits module (scaffold)
- **audits/audits.module.ts** - Audits module (scaffold)

These are scaffolds for future feature development.

## Entity Structure

All entities include:
- UUID primary key
- Created/Updated timestamps
- Optional soft delete (deletedAt)
- TypeORM decorators with proper indices
- Relationships to other entities
- Metadata JSON field for extensibility

## Database Schema

### Tables
- **users** - User accounts with authentication
- **organizations** - Organization/company records
- **api_keys** - API key management
- **audit_logs** - Mutation audit trail (from interceptor)
- **typeorm_migrations** - Migration tracking

### Indices
- Email (unique)
- Organization ID
- User role
- Creation dates
- API key hash (unique)
- Soft deletes

## Key Features Implemented

### Authentication & Authorization
- User registration with password strength requirements
- Email/password login
- JWT tokens (15min access, 7day refresh)
- Role-based access control (RBAC)
- API key authentication
- Refresh token rotation

### API Standards
- Consistent response format with metadata
- Pagination support with customizable sorting
- Comprehensive error handling with error codes
- API versioning (URI-based)
- Swagger/OpenAPI documentation

### Security
- Password hashing with bcrypt
- SQL injection prevention (TypeORM parameterization)
- Rate limiting
- CORS configuration
- Helmet security headers
- HTTPS support in production

### Audit & Logging
- Mutation audit trail with interceptor
- Request logging
- Error logging with severity levels
- Daily rotating log files

### Code Quality
- TypeScript with strict mode
- ESLint rules
- Prettier formatting
- Jest test configuration
- Path aliases for clean imports

## Development Workflow

### Quick Commands
```bash
make install              # Install dependencies
make dev                  # Start dev server with hot reload
make build                # Build for production
make test                 # Run tests
make lint                 # Run linter
make format               # Format code
make docker-up            # Start Docker containers
make docker-down          # Stop Docker containers
```

### File Naming Conventions
- Controllers: `*.controller.ts`
- Services: `*.service.ts`
- Entities: `*.entity.ts`
- DTOs: `*.dto.ts`
- Modules: `*.module.ts`
- Decorators: `*.decorator.ts`
- Guards: `*.guard.ts`
- Filters: `*.filter.ts`
- Interceptors: `*.interceptor.ts`
- Pipes: `*.pipe.ts`
- Strategies: `*.strategy.ts`
- Utilities: `*.util.ts`

## Dependencies

### Core Framework
- NestJS 10+
- TypeORM (PostgreSQL)
- Passport.js (authentication)

### Database & Cache
- PostgreSQL driver
- ioredis (Redis client)
- Bull (job queues)

### Validation & Transformation
- class-validator
- class-transformer

### Security
- bcrypt (password hashing)
- helmet (HTTP headers)
- passport-jwt

### Utilities
- uuid (UUID generation)
- winston (logging)
- compression (HTTP compression)

### Development
- TypeScript
- ESLint
- Prettier
- Jest

## Getting Started

1. Copy `.env.example` to `.env` and configure
2. Run `make install` to install dependencies
3. Run `make docker-up` to start PostgreSQL and Redis
4. Run `make dev` to start the development server
5. Open http://localhost:3000/api/docs for API documentation
6. Use the Auth endpoints to register and authenticate

## Next Steps for Feature Development

1. **Create Feature Module** - Copy module structure from existing auth module
2. **Define Entities** - Create TypeORM entities with proper decorators
3. **Create DTOs** - Define request/response DTOs with validation
4. **Implement Service** - Business logic layer
5. **Create Controller** - REST endpoints with Swagger decorators
6. **Add Tests** - Unit and integration tests
7. **Register in AppModule** - Import feature module

Refer to `src/auth/` for a complete example of module structure.
