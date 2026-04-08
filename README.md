# HCU Registry Platform

Hungarian Carbon Unit (HCU) - Certification and Registry System

**Magyar**: HCU Nyilvántartás Platform - Magyar szénkredit-tanúsítási és nyilvántartási rendszer

## Overview

The HCU Registry Platform is a comprehensive system for managing carbon credit projects, issuing Hungarian Carbon Units (HCU), conducting verifications, and maintaining a transparent public registry in compliance with Hungarian legal requirements.

The platform integrates with Hungary's accounting regulations (Számviteli törvény - Accounting Act), civil law code (Ptk. - Polgári Törvénykönyv), and EU carbon reduction frameworks (EU CRCF - Consolidated Registry for Carbon Finance).

## Key Features

- **Project Management**: Create, validate, and register carbon credit projects across multiple sectors
- **HCU Issuance & Trading**: Issue, transfer, and retire Hungarian Carbon Units with full traceability
- **Verification Framework**: Manage design and monitoring verifications with configurable findings workflow
- **Apport (In-Kind Contribution) Management**: Complete workflow for in-kind asset contributions including:
  - Valuation by independent appraiser
  - Könyvvizsgáló (auditor) review per Hungarian law
  - Shareholder meeting approval
  - Court registration (Cégbíróság)
- **Public Registry**: Searchable registry of all projects and HCU units for transparency
- **Reporting & Audit Trail**: Comprehensive reporting, export capabilities, and immutable audit trail
- **Webhook Notifications**: Real-time event notifications for system integrations

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         HCU Registry Platform                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                      API Layer (REST/OpenAPI)                    │  │
│  │  Authentication | Projects | HCU | Verification | Apport | etc  │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                              ↓                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                      Application Services                        │  │
│  │  Project | HCU | Verification | Apport | Registry | Reporting   │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                              ↓                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                   Data Access & Business Logic                   │  │
│  │         Repositories | Validators | State Machines               │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                              ↓                                         │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │               Persistence & Cache Layers                        │   │
│  │  ┌──────────────────┐      ┌──────────────┐    ┌────────────┐  │   │
│  │  │  PostgreSQL      │      │  Redis Cache │    │ Blockchain │  │   │
│  │  │  (Primary DB)    │      │  (Sessions)  │    │ (Immutable)│  │   │
│  │  └──────────────────┘      └──────────────┘    └────────────┘  │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                    External Integrations                         │  │
│  │  Webhooks | Email | Document Storage | Blockchain Verification  │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Backend
- **Runtime**: Node.js 20+ (JavaScript/TypeScript)
- **Framework**: Express.js or NestJS
- **Authentication**: JWT (JSON Web Tokens)
- **API Specification**: OpenAPI 3.0.3 (Swagger)

### Database
- **Primary**: PostgreSQL 16+ (relational data, transactions)
- **Cache**: Redis 7+ (sessions, rate limiting)
- **Queue**: RabbitMQ (async operations)

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Orchestration**: Kubernetes (production)
- **CI/CD**: GitHub Actions
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)

### Security
- **SSL/TLS**: HTTPS enforced
- **Rate Limiting**: Token bucket algorithm (Redis-based)
- **CORS**: Configurable cross-origin policies
- **Input Validation**: JSON Schema validation
- **Audit Logging**: Immutable transaction records

## Prerequisites

- **Node.js** 20.0.0 or higher
- **PostgreSQL** 16.0 or higher
- **Redis** 7.0 or higher
- **Docker** 24.0+ (for containerized deployment)
- **Docker Compose** 2.0+ (for local development)
- **Git** 2.30+

## Quick Start

### 1. Clone Repository
```bash
git clone https://github.com/tendlerbaut/hcu-platform.git
cd hcu-platform
```

### 2. Environment Setup
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Start Services
```bash
docker-compose up -d
```

### 4. Initialize Database
```bash
docker-compose exec app npm run db:migrate
docker-compose exec app npm run db:seed
```

### 5. Access Platform
- **API**: http://localhost:3000/api/v1
- **Swagger UI**: http://localhost:3000/docs
- **Admin Panel**: http://localhost:3001

## Development Setup

### Installation
```bash
# Install dependencies
npm install

# Install dev dependencies
npm install --save-dev
```

### Database Operations
```bash
# Create database
npm run db:create

# Run migrations
npm run db:migrate

# Seed test data
npm run db:seed

# Reset database (development only)
npm run db:reset
```

### Development Server
```bash
# Start with hot reload
npm run dev

# Start with debugging
npm run dev:debug

# Run in production mode
npm start
```

### Testing
```bash
# Run unit tests
npm run test

# Run integration tests
npm run test:integration

# Run e2e tests
npm run test:e2e

# Generate coverage report
npm run test:coverage
```

### Linting & Formatting
```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Type check (TypeScript)
npm run type-check
```

## Environment Variables

### Core Configuration
```bash
# Node environment
NODE_ENV=development|staging|production
PORT=3000
APP_NAME=hcu-platform

# API Configuration
API_VERSION=1.0.0
API_BASE_URL=http://localhost:3000/api/v1
CORS_ORIGIN=http://localhost:3001
RATE_LIMIT_WINDOW_MS=3600000
RATE_LIMIT_MAX_REQUESTS=1000
```

### Database
```bash
# PostgreSQL
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=hcu_registry
DATABASE_USER=postgres
DATABASE_PASSWORD=secure_password
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10
DATABASE_SSL=false
```

### Cache & Sessions
```bash
# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
REDIS_KEY_PREFIX=hcu:
```

### Authentication
```bash
# JWT Tokens
JWT_SECRET=your_secret_key_here
JWT_ACCESS_TOKEN_EXPIRY=3600
JWT_REFRESH_TOKEN_EXPIRY=604800

# Password Policy
PASSWORD_MIN_LENGTH=8
PASSWORD_REQUIRE_UPPERCASE=true
PASSWORD_REQUIRE_NUMBERS=true
PASSWORD_REQUIRE_SPECIAL_CHARS=true
```

### Email Configuration
```bash
# SMTP Server
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=app_specific_password
SMTP_FROM_EMAIL=noreply@hcu-registry.hu
SMTP_FROM_NAME="HCU Registry"

# Email Templates
EMAIL_TEMPLATE_DIR=./src/templates/emails
```

### File Storage
```bash
# S3 or MinIO
STORAGE_TYPE=s3|minio|local
STORAGE_BUCKET=hcu-documents
STORAGE_REGION=eu-central-1
STORAGE_ACCESS_KEY=your_access_key
STORAGE_SECRET_KEY=your_secret_key
STORAGE_ENDPOINT=http://localhost:9000

# Local Storage (development)
STORAGE_LOCAL_DIR=./uploads
```

### Blockchain Integration
```bash
# Blockchain Configuration
BLOCKCHAIN_ENABLED=true
BLOCKCHAIN_PROVIDER=ethereum|polygon
BLOCKCHAIN_RPC_URL=https://rpc-url
BLOCKCHAIN_CONTRACT_ADDRESS=0x...
BLOCKCHAIN_NETWORK_ID=1
```

### Logging & Monitoring
```bash
# Logging
LOG_LEVEL=info|debug|warn|error
LOG_FORMAT=json|text
LOG_DIR=./logs

# Prometheus Metrics
METRICS_ENABLED=true
METRICS_PORT=9090

# Sentry Error Tracking
SENTRY_DSN=https://key@sentry.io/project
SENTRY_ENVIRONMENT=production
```

### External Services
```bash
# Notification Services
WEBHOOK_TIMEOUT=10000
WEBHOOK_RETRY_COUNT=3
WEBHOOK_RETRY_DELAY=5000

# Document Service
DOCUMENT_SERVICE_URL=http://document-service:8080

# Verification Service
VERIFICATION_SERVICE_URL=http://verification-service:8080
```

## Project Structure

```
hcu-platform/
├── docs/
│   ├── openapi.yaml              # OpenAPI 3.0 specification
│   ├── architecture.md            # Architecture documentation
│   ├── api-guide.md              # API usage guide
│   └── database-schema.md         # Database schema documentation
├── src/
│   ├── api/
│   │   ├── routes/               # Express route definitions
│   │   ├── controllers/          # Request handlers
│   │   ├── middleware/           # Custom middleware
│   │   └── validators/           # Request validation schemas
│   ├── services/
│   │   ├── auth/                 # Authentication service
│   │   ├── projects/             # Project management
│   │   ├── hcu/                  # HCU unit management
│   │   ├── verification/         # Verification workflow
│   │   ├── apport/               # In-kind contribution workflow
│   │   ├── registry/             # Public registry
│   │   ├── reporting/            # Reporting & exports
│   │   └── notifications/        # Webhook notifications
│   ├── models/
│   │   ├── user.ts               # User entity
│   │   ├── organization.ts       # Organization entity
│   │   ├── project.ts            # Project entity
│   │   ├── hcu-unit.ts           # HCU unit entity
│   │   ├── verification.ts       # Verification entity
│   │   ├── apport.ts             # Apport entity
│   │   ├── audit-trail.ts        # Audit trail entity
│   │   └── index.ts              # Model exports
│   ├── repositories/
│   │   ├── base.repository.ts    # Base repository pattern
│   │   ├── user.repository.ts
│   │   ├── project.repository.ts
│   │   ├── hcu.repository.ts
│   │   └── ...
│   ├── database/
│   │   ├── migrations/           # Database migrations
│   │   ├── seeders/              # Database seeders
│   │   └── connection.ts         # Database connection setup
│   ├── utils/
│   │   ├── errors/               # Custom error classes
│   │   ├── logger/               # Logging utility
│   │   ├── validators/           # Validation helpers
│   │   ├── crypto/               # Cryptographic utilities
│   │   └── helpers/              # General helpers
│   ├── config/
│   │   ├── database.ts           # Database configuration
│   │   ├── auth.ts               # Auth configuration
│   │   ├── redis.ts              # Redis configuration
│   │   └── index.ts              # Configuration loader
│   ├── types/
│   │   ├── index.ts              # TypeScript type definitions
│   │   └── express.d.ts          # Express augmentation
│   ├── middleware/
│   │   ├── auth.ts               # Authentication middleware
│   │   ├── authorization.ts      # Authorization middleware
│   │   ├── error-handler.ts      # Global error handler
│   │   ├── rate-limit.ts         # Rate limiting
│   │   └── audit.ts              # Audit trail middleware
│   └── app.ts                    # Express app setup
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.example                  # Environment variables template
├── .dockerignore
├── .gitignore
├── docker-compose.yaml           # Docker Compose configuration
├── Dockerfile                    # Production Dockerfile
├── Dockerfile.dev                # Development Dockerfile
├── package.json
├── package-lock.json
├── tsconfig.json                 # TypeScript configuration
├── jest.config.js                # Test configuration
└── README.md                     # This file
```

## Database Schema Overview

### Core Tables
- **users**: System users with roles and permissions
- **organizations**: Legal entities managing projects
- **projects**: Carbon credit project records
- **hcu_units**: Individual HCU unit tracking
- **verifications**: Verification process records
- **certificates**: Issued certificates
- **apport_records**: In-kind contribution records
- **audit_trail**: Immutable transaction log
- **documents**: File and document references
- **methodologies**: Approved calculation methodologies

### Key Relationships
- Organization → Users (one-to-many)
- Organization → Projects (one-to-many)
- Project → HCU Units (one-to-many)
- Project → Verifications (one-to-many)
- Verification → Certificate (one-to-one)
- Organization → Apport Records (one-to-many)
- All operations → Audit Trail (one-to-many)

## API Documentation

Complete OpenAPI 3.0.3 specification available at `/docs/openapi.yaml`

### Quick API Examples

**Authentication**
```bash
# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!"
  }'

# Response includes JWT token
```

**Create Project**
```bash
curl -X POST http://localhost:3000/api/v1/projects \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Solar Panel Installation",
    "description": "500kW solar installation...",
    "sector": "renewable_energy",
    "location": {
      "county": "Budapest",
      "municipality": "Budapest"
    },
    "startDate": "2024-01-15",
    "baselineScenario": "Grid electricity at 0.25 tCO2/MWh",
    "projectedEmissionReduction": 250
  }'
```

**Verify HCU Unit**
```bash
# Public endpoint - no authentication required
curl http://localhost:3000/api/v1/registry/hcu/HCU-HU-2024-001234/verify
```

For complete API documentation, see `/docs/openapi.yaml` or visit Swagger UI at `/docs` after starting the server.

## Deployment Guide

### Kubernetes Deployment

**Prerequisites**
- Kubernetes cluster (1.24+)
- kubectl configured
- Container registry access
- Helm 3.0+ (optional)

**Deployment Steps**

1. **Build and Push Docker Image**
```bash
docker build -t registry.example.com/hcu-platform:1.0.0 .
docker push registry.example.com/hcu-platform:1.0.0
```

2. **Create Kubernetes Manifests**
- See `/deployment/k8s/` directory for manifests
- Update image references and environment variables
- Configure persistent volumes for PostgreSQL

3. **Deploy to Cluster**
```bash
kubectl create namespace hcu-production
kubectl apply -f deployment/k8s/ -n hcu-production
```

4. **Configure Ingress**
```bash
kubectl apply -f deployment/k8s/ingress.yaml -n hcu-production
```

5. **Health Checks**
```bash
kubectl get pods -n hcu-production
kubectl logs -f deployment/hcu-api -n hcu-production
```

### Docker Compose (Staging/Development)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Run migrations
docker-compose exec app npm run db:migrate

# Stop services
docker-compose down
```

### Environment-Specific Configuration

**Development**
- NODE_ENV=development
- DATABASE_SSL=false
- CORS_ORIGIN=http://localhost:3001
- LOG_LEVEL=debug

**Staging**
- NODE_ENV=staging
- DATABASE_SSL=true
- CORS_ORIGIN=https://staging.example.com
- LOG_LEVEL=info

**Production**
- NODE_ENV=production
- DATABASE_SSL=true
- CORS_ORIGIN=https://hcu-registry.hu
- LOG_LEVEL=warn
- Enable all monitoring and security features

## Legal & Compliance

### Hungarian Legal Framework
- **Ptk.** (Polgári Törvénykönyv) - Civil Code for legal entity operations
- **Számviteli törvény** - Accounting Act for financial reporting
- **Tkt.** (Товаришество кооператив törvény) - Corporate law
- **EU CRCF** - Consolidated Registry for Carbon Finance
- **EU ETS** - Emissions Trading System regulations

### Apport (In-Kind Contribution) Compliance
The platform implements full workflow compliance for Hungarian corporate apport:
- Independent valuation required (szüksége)
- Könyvvizsgáló (auditor) review and approval
- Shareholder meeting approval (Közgyűlés)
- Court registration with Cégbíróság (Corporate Court)
- Accounting entries per Számviteli törvény

### Data Protection
- **GDPR Compliance**: User data handling per GDPR requirements
- **Data Retention**: Audit trail retention per Hungarian law (min. 8 years)
- **Encryption**: Data at rest (AES-256) and in transit (TLS 1.3)
- **Access Control**: Role-based access control (RBAC)

## Monitoring & Operations

### Health Checks
```bash
# Application health
curl http://localhost:3000/api/v1/health

# Database connection
curl http://localhost:3000/api/v1/health/db

# Cache connection
curl http://localhost:3000/api/v1/health/cache
```

### Metrics
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3000 (admin dashboard)
- **Key Metrics**:
  - API request latency
  - Database query performance
  - Cache hit/miss rates
  - Error rates and exceptions
  - Active user sessions

### Logging
- **Log Aggregation**: ELK Stack (Elasticsearch + Kibana)
- **Log Retention**: 30 days in ELK, 8 years in cold storage
- **Alert Integration**: Pagerduty, Slack, Email

### Backup & Recovery
```bash
# Backup database
docker-compose exec postgres pg_dump -U postgres hcu_registry > backup.sql

# Restore database
docker-compose exec postgres psql -U postgres hcu_registry < backup.sql
```

## Contributing

### Getting Started
1. Fork repository
2. Create feature branch: `git checkout -b feature/description`
3. Make changes and commit: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature/description`
5. Submit pull request

### Code Standards
- Use TypeScript for all new code
- Follow ESLint configuration
- Write unit tests for new functions
- Maintain >80% code coverage
- Document public APIs with JSDoc

### Commit Convention
Follow conventional commits:
```
feat: Add new feature
fix: Fix bug
docs: Documentation changes
test: Test additions
refactor: Code refactoring
chore: Maintenance tasks
```

## License

**Proprietary License**

This software is proprietary and confidential. Unauthorized copying or distribution is prohibited.

All rights reserved © 2024 Tendler Baut Kft.

## Support & Contact

**Email**: ugyvezetes@tendlerbaut.hu

**Website**: https://tendlerbaut.hu

**Issues & Feature Requests**: Create issue in this repository

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for version history and release notes.

## Related Documentation

- [OpenAPI Specification](./docs/openapi.yaml) - Complete API reference
- [Database Schema](./docs/database-schema.md) - Database structure
- [Architecture Guide](./docs/architecture.md) - System design
- [API Usage Guide](./docs/api-guide.md) - Integration guide
- [Deployment Guide](./deployment/README.md) - Production deployment
