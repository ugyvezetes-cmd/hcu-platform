# HCU Platform Backend - Setup Guide

Hungarian Carbon Unit (HCU) Carbon Credit Certification System - NestJS Backend

## Table of Contents

- [Requirements](#requirements)
- [Quick Start](#quick-start)
- [Environment Configuration](#environment-configuration)
- [Database Setup](#database-setup)
- [Development](#development)
- [Production Deployment](#production-deployment)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Authentication](#authentication)
- [HCU Serial Format](#hcu-serial-format)

## Requirements

- Node.js 18.0.0 or higher
- npm 9.0.0 or higher
- PostgreSQL 14 or higher
- Redis 7 or higher
- Docker and Docker Compose (optional, for containerized development)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

Or using the Makefile:

```bash
make install
```

### 2. Configure Environment Variables

Copy the example environment file and update with your configuration:

```bash
cp .env.example .env
```

Edit `.env` with your database and Redis credentials.

### 3. Start Dependencies (Docker)

```bash
make docker-up
```

This starts PostgreSQL and Redis containers.

### 4. Start Development Server

```bash
make dev
```

The API will be available at `http://localhost:3000`

### 5. Access Swagger Documentation

Open `http://localhost:3000/api/docs` in your browser.

## Environment Configuration

The application requires the following environment variables:

### Application

```
NODE_ENV=development          # Environment: development, staging, production
PORT=3000                     # Server port
API_VERSION=v1                # API version
LOG_LEVEL=debug               # Logging level
```

### Database (PostgreSQL)

```
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=hcu_user
DB_PASSWORD=your_secure_password
DB_NAME=hcu_platform
DB_SSL=false
DB_SYNCHRONIZE=false          # NEVER use true in production
DB_LOGGING=false              # Enable for debugging
```

### Redis

```
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
REDIS_TTL=3600
```

### Authentication

```
JWT_SECRET=your_secret_key_here                    # Access token secret
JWT_EXPIRATION=900                                  # 15 minutes
JWT_REFRESH_SECRET=your_refresh_secret_here        # Refresh token secret
JWT_REFRESH_EXPIRATION=604800                       # 7 days
```

### Security

```
API_KEY_SECRET=your_api_key_secret
BCRYPT_ROUNDS=10                                    # Password hashing rounds
RATE_LIMIT_WINDOW_MS=900000                        # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100                        # Per window
```

### Email (Optional)

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@hcu-platform.com
SMTP_PASSWORD=your_email_password
SMTP_FROM_EMAIL=noreply@hcu-platform.com
SMTP_FROM_NAME=HCU Platform
```

### CORS

```
CORS_ORIGIN=http://localhost:3000
CORS_CREDENTIALS=true
```

## Database Setup

### Create Database

```bash
createdb -U postgres hcu_platform
```

### Run Migrations

```bash
make migration-run
```

### Generate New Migration

After modifying entities, generate a migration:

```bash
make migration-generate -- src/migrations/AddNewColumn
```

## Development

### Development Server with Hot Reload

```bash
make dev
```

### Debug Mode

```bash
make dev-debug
```

Then attach your debugger to port 9229.

### Running Tests

```bash
# Run all tests
make test

# Watch mode
make test-watch

# With coverage
make test-cov
```

### Code Quality

```bash
# Run ESLint
make lint

# Auto-format code
make format
```

## Production Deployment

### 1. Build Application

```bash
make build
```

### 2. Environment Configuration

Create a production `.env` file with secure values:

```bash
cp .env.example .env.production
# Edit with production values
```

### 3. Docker Deployment

#### Using Docker Compose

```bash
# Build and start containers
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop containers
docker-compose -f docker-compose.prod.yml down
```

#### Manual Docker Build

```bash
# Build production image
docker build -f Dockerfile.prod -t hcu-platform-api:latest .

# Run container
docker run -d \
  --name hcu-api \
  --env-file .env.production \
  -p 3000:3000 \
  hcu-platform-api:latest
```

### 4. Environment Variables for Production

**Critical Security Notes:**

- Use strong, randomly generated JWT secrets
- Use HTTPS only in production
- Store sensitive values in a secrets manager
- Rotate API keys regularly
- Enable database SSL connections
- Set `BCRYPT_ROUNDS=12` or higher
- Implement proper CORS restrictions

### 5. Database Migrations in Production

```bash
# Run migrations before deploying new code
npm run migration:run

# Verify migrations
npm run typeorm -- migration:show
```

## API Documentation

### Swagger/OpenAPI

The API documentation is automatically generated at:

```
http://localhost:3000/api/docs
```

### Authentication

#### JWT Bearer Token

Include in requests:

```
Authorization: Bearer <access_token>
```

#### API Key

Include in header:

```
X-API-Key: <api_key>
```

### User Roles

- `admin` - Full system access
- `project_developer` - Develop and submit projects
- `ekr_auditor` - Audit carbon credits
- `registry_operator` - Registry operations
- `konyvvizsgalo` - Financial auditor
- `apportor` - Contribution reviewer

## Project Structure

```
src/
├── main.ts                          # Application entry point
├── app.module.ts                    # Root module
│
├── config/                          # Configuration files
│   ├── app.config.ts               # Application config
│   ├── database.config.ts           # TypeORM config
│   ├── jwt.config.ts                # JWT config
│   └── redis.config.ts              # Redis/Bull config
│
├── common/                          # Shared utilities
│   ├── decorators/                  # Custom decorators
│   │   ├── roles.decorator.ts
│   │   ├── current-user.decorator.ts
│   │   └── api-paginated.decorator.ts
│   ├── filters/                     # Exception filters
│   │   ├── http-exception.filter.ts
│   │   └── typeorm-exception.filter.ts
│   ├── guards/                      # Auth guards
│   │   ├── jwt-auth.guard.ts
│   │   ├── roles.guard.ts
│   │   └── api-key.guard.ts
│   ├── interceptors/                # Interceptors
│   │   ├── transform.interceptor.ts
│   │   └── audit-trail.interceptor.ts
│   ├── pipes/                       # Validation pipes
│   │   └── parse-uuid.pipe.ts
│   ├── dto/                         # Common DTOs
│   │   ├── pagination.dto.ts
│   │   └── api-response.dto.ts
│   └── utils/                       # Utilities
│       ├── hcu-serial.util.ts
│       ├── encryption.util.ts
│       ├── pagination.util.ts
│       └── logger.util.ts
│
├── auth/                            # Authentication module
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── entities/
│   │   ├── user.entity.ts
│   │   ├── organization.entity.ts
│   │   └── api-key.entity.ts
│   ├── dto/
│   │   ├── login.dto.ts
│   │   ├── register.dto.ts
│   │   └── auth-response.dto.ts
│   └── strategies/
│       ├── jwt.strategy.ts
│       └── api-key.strategy.ts
│
└── modules/                         # Feature modules
    ├── projects/
    ├── credits/
    └── audits/
```

## Authentication

### User Registration

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!",
    "firstName": "John",
    "lastName": "Doe",
    "role": "project_developer",
    "organizationId": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

Password Requirements:
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character (@$!%*?&)

### User Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!"
  }'
```

### Token Refresh

```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<refresh_token>"
  }'
```

### Get Current User

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <access_token>"
```

## HCU Serial Format

HCU serial numbers follow this format:

```
HU-HCU-[SECTOR]-[YEAR]-[PROJECT]-[VINTAGE]-[SERIAL]
```

Example: `HU-HCU-EE-2024-ABC001-2023-000001`

### Sectors

- `EE` - Energy Efficiency
- `RE` - Renewable Energy
- `BU` - Buildings
- `WM` - Waste Management
- `AG` - Agriculture
- `TR` - Transport

### Components

- **SECTOR**: 2-character code
- **YEAR**: 4-digit year of credit issuance
- **PROJECT**: Project identifier (alphanumeric)
- **VINTAGE**: 4-digit year of credit generation
- **SERIAL**: 6-digit serial number

### Validation

Use the `HcuSerialUtil` for generation and validation:

```typescript
import { HcuSerialUtil } from '@common/utils/hcu-serial.util';

// Generate serial
const serial = HcuSerialUtil.generateSerial({
  sector: 'EE',
  year: 2024,
  projectId: 'ABC001',
  vintage: 2023,
  serial: 1,
});
// Returns: HU-HCU-EE-2024-ABC001-2023-000001

// Validate serial
const isValid = HcuSerialUtil.isValidSerial(serial);

// Parse serial
const components = HcuSerialUtil.parseSerial(serial);
```

## Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL is running
psql -U hcu_user -h localhost -d hcu_platform -c "SELECT 1"

# Check logs
make docker-logs
```

### Redis Connection Issues

```bash
# Connect to Redis
redis-cli -h localhost -p 6379

# Check connection
PING  # Should return PONG
```

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Clear Cache

```bash
# Clear Redis cache
redis-cli FLUSHALL

# Restart application
make docker-down && make docker-up
```

## Security Best Practices

1. **Secrets Management**
   - Never commit `.env` files
   - Use environment variable secrets in CI/CD
   - Rotate secrets regularly

2. **Password Security**
   - Enforce strong password requirements
   - Use bcrypt hashing with appropriate rounds
   - Implement rate limiting on login

3. **API Security**
   - Use HTTPS in production
   - Implement CORS correctly
   - Use helmet for security headers
   - Rate limit API endpoints

4. **Database Security**
   - Use SQL parameterized queries (TypeORM handles this)
   - Enable SSL for database connections
   - Regular backups

5. **Audit Logging**
   - Log all mutations (POST, PUT, PATCH, DELETE)
   - Store audit trail in database
   - Retain logs per compliance requirements

## Support

For issues or questions, create an issue in the repository or contact the development team.
