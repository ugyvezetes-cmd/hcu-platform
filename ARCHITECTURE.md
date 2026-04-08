# HCU Platform Architecture

## System Overview

The HCU (Hungarian Carbon Unit) Platform is a production-grade carbon credit certification system designed for 99.5% availability with enterprise-grade security.

```
┌─────────────────────────────────────────────────────────────┐
│                     External Users (HTTPS)                  │
└────────────────────────┬────────────────────────────────────┘
                         │
         ┌───────────────┴────────────────┐
         │                                 │
    ┌────▼─────┐                   ┌──────▼──────┐
    │  Ingress  │                   │   Ingress    │
    │(TLS 1.3)  │                   │ Controller   │
    └────┬─────┘                   └──────────────┘
         │
    ┌────┴──────────────────────────────┐
    │      Nginx Reverse Proxy           │
    │  - Rate limiting (100 req/s)      │
    │  - Security headers               │
    │  - Gzip compression               │
    │  - Static file caching            │
    └────┬──────────────────────────────┘
         │
    ┌────┴────────────────────────────────────────┐
    │                                              │
┌───▼────────┐                         ┌─────────▼───────┐
│  Frontend   │                         │  Backend API    │
│ (Next.js)   │                         │  (NestJS)       │
│ - 2 replicas│                         │  - 3 replicas   │
│ - 512MB RAM │                         │  - 512MB RAM    │
│ - Static    │                         │  - WebSocket    │
│   rendering │                         │    support      │
└────┬────────┘                         └────────┬────────┘
     │                                           │
     └───────────────────┬──────────────────────┘
                         │
            ┌────────────┴─────────────┐
            │                           │
     ┌──────▼────────┐        ┌────────▼──────┐
     │  PostgreSQL   │        │     Redis      │
     │  - Stateful   │        │  - Cache       │
     │  - 50GB PVC   │        │  - Sessions    │
     │  - Backups    │        │  - Queues      │
     └───────────────┘        └────────────────┘
```

## Service Architecture

### Frontend (Next.js)

**Purpose**: Server-side rendered React application for user interface

**Configuration**:
- Docker image: `node:20-alpine`
- Replicas: 2 (production)
- Memory: 256Mi requests, 512Mi limits
- CPU: 250m requests, 500m limits
- Port: 3001 (internal), 80/443 (external via Nginx)

**Features**:
- Server-side rendering (SSR) for SEO
- Incremental static regeneration (ISR)
- Static asset optimization
- Image optimization
- CSS-in-JS support

**Health Check**:
- HTTP GET `/` (readiness)
- Startup probe: 30 second grace period
- Liveness: every 10 seconds

### Backend API (NestJS)

**Purpose**: RESTful API for carbon credit management and verification

**Configuration**:
- Docker image: `node:20-alpine`
- Replicas: 3 (production, min for HA)
- Memory: 256Mi requests, 512Mi limits
- CPU: 250m requests, 500m limits
- Port: 3000 (internal), 80/443 (external via Nginx)

**Features**:
- Request validation with class-validator
- JWT authentication
- Database migrations (TypeORM)
- Swagger/OpenAPI documentation
- Request/response logging
- Error handling middleware
- Health check endpoints

**Health Endpoints**:
- `GET /health` - Basic liveness
- `GET /health/ready` - Readiness (checks DB & cache)
- `GET /metrics` - Prometheus metrics

**Database Migration**:
- Runs as init container before deployment
- Uses TypeORM migrations
- Executes in order: `*.initial.ts`, `*.*.ts`

### PostgreSQL Database

**Purpose**: Primary data store with ACID compliance

**Configuration**:
- Image: `postgres:16-alpine`
- Replicas: 1 (StatefulSet)
- Storage: 50Gi PVC
- Port: 5432
- User: `hcu_user`

**Features**:
- UUID primary keys with pgcrypto
- Full-text search with pg_trgm
- JSON support with pgcrypto
- Replication ready (wal_level=replica)
- Automated backups
- Connection pooling ready

**Schema**:
- `hcu.users` - User accounts and authentication
- `hcu.carbon_credits` - Carbon credit records
- `hcu.audit_logs` - Compliance audit trail

**Backup Strategy**:
- Daily pg_dump compressed backups
- S3 upload with 30-day retention
- Automatic WAL archiving ready
- Point-in-time recovery capable

### Redis Cache

**Purpose**: Distributed caching and session store

**Configuration**:
- Image: `redis:7-alpine`
- Replicas: 1 (single node)
- Storage: 10Gi PVC
- Port: 6379
- Memory limit: 4GB with LRU eviction

**Features**:
- Persistence with AOF
- Authentication required
- LRU eviction policy
- Slowlog monitoring
- Replication ready

**Usage**:
- Session storage
- Cache layer for database queries
- Rate limit counters
- Job queue (Bull library)
- WebSocket message broadcasting

### Nginx Reverse Proxy

**Purpose**: TLS termination, rate limiting, static file serving

**Configuration**:
- Image: `nginx:1.25-alpine`
- Replicas: 1
- Ports: 80 (redirect), 443 (HTTPS)
- Health check: `GET /health` on port 8080

**Features**:
- TLS 1.3 termination
- Rate limiting: 100 req/s general, 10 req/s API
- Request buffering for large payloads (20MB)
- Gzip compression (level 6)
- Security headers (HSTS, CSP, etc.)
- Static file caching (7 days for assets)
- WebSocket support
- Access logging with request timing

**Routing**:
- `/api/*` → backend:3000
- `/` → frontend:3001
- `/static/*` → cached frontend assets

## Kubernetes Architecture

### Namespace

- `hcu-system`: Isolated namespace for all HCU components
- Labels: app, version, environment, managed-by

### ConfigMaps

**backend-config**:
- API version and port
- Database connection parameters
- Redis configuration
- CORS settings
- Feature flags
- Monitoring settings

**frontend-config**:
- API endpoint URLs
- Analytics configuration
- Feature flags
- Authentication settings

### Secrets

- Database credentials (user, password)
- Redis password
- JWT secrets
- API keys (internal, external)
- SMTP credentials
- Encryption keys
- Storage credentials
- TLS certificates

### Services

**ClusterIP Services** (internal only):
- `backend-service`: 3000
- `frontend-service`: 3001
- `postgres-service`: 5432 (headless for StatefulSet)
- `redis-service`: 6379

### Deployments

**Backend Deployment**:
- 3 replicas (HA)
- Rolling update: 1 surge, 0 unavailable
- Init container for database migrations
- Anti-affinity for distribution
- Termination grace period: 30 seconds

**Frontend Deployment**:
- 2 replicas (HA)
- Rolling update: 1 surge, 0 unavailable
- Anti-affinity for distribution
- Termination grace period: 30 seconds

### StatefulSets

**PostgreSQL**:
- 1 replica (single primary)
- Persistent volume: 50Gi
- Init container for schema setup
- Headless service for stable DNS

**Redis** (as Deployment):
- 1 replica
- Persistent volume: 10Gi
- AOF persistence enabled

### Ingress

**TLS Configuration**:
- Certificate management via cert-manager
- Let's Encrypt integration
- HTTP to HTTPS redirect
- Multiple domains: hcu-registry.hu, api.hcu-registry.hu

**Routing Rules**:
- `hcu-registry.hu/*` → frontend-service:3001
- `api.hcu-registry.hu/*` → backend-service:3000

### Network Policies

**Default Deny All**:
- All ingress/egress denied by default
- Exception: DNS required for service discovery

**Allowed Flows**:
- External → frontend (via Ingress)
- External → backend (via Ingress)
- Frontend ↔ backend (direct)
- Backend ↔ PostgreSQL
- Backend ↔ Redis
- Inter-pod DNS resolution

### Autoscaling (HPA)

**Backend**:
- Min: 3, Max: 10 replicas
- Metrics: CPU (70%), Memory (80%)
- Scale up: 100% increase, 60s stabilization
- Scale down: 50% decrease, 300s stabilization

**Frontend**:
- Min: 2, Max: 8 replicas
- Metrics: CPU (75%), Memory (85%)
- Similar scaling policies

### Pod Disruption Budgets

**Backend PDB**:
- Min available: 2 replicas
- Prevents simultaneous eviction

**Frontend PDB**:
- Min available: 1 replica
- Ensures availability during node maintenance

## Data Flow

### User Authentication

```
1. User submits credentials
2. Backend validates password hash
3. Backend issues JWT token (3600s expiry)
4. Backend stores session in Redis
5. Frontend stores token in secure HTTP-only cookie
6. Subsequent requests include token in Authorization header
7. Backend validates token signature and checks Redis session
```

### Carbon Credit Registration

```
1. Frontend submits form with verification data
2. Backend validates inputs with class-validator
3. Backend starts database transaction
4. Backend creates credit_id and certification_number
5. Backend encrypts sensitive fields with AES-256
6. Backend inserts record with audit trail
7. Backend creates audit log entry
8. Database transaction commits
9. Frontend receives confirmation
10. Cache invalidated for listing endpoints
```

### Real-time Updates

```
1. Backend publishes event to Redis channel
2. WebSocket server picks up Redis message
3. WebSocket broadcasts to connected clients
4. Frontend updates UI reactively
```

## Security Architecture

### Network Security

- **TLS 1.3**: All external communication encrypted
- **Mutual TLS**: Optional pod-to-pod encryption
- **Network Policies**: Microsegmentation
- **Firewalls**: Cloud provider network security groups

### Application Security

- **Input Validation**: class-validator on all inputs
- **SQL Injection**: Parameterized queries (TypeORM)
- **XSS Protection**: React auto-escaping, CSP headers
- **CSRF Protection**: SameSite cookies, token validation
- **Rate Limiting**: IP-based, per-endpoint

### Data Security

- **At Rest**: Encrypted volumes, database encryption
- **In Transit**: TLS 1.3, perfect forward secrecy
- **Encryption Keys**: Rotated quarterly
- **Sensitive Fields**: AES-256 encryption
- **Audit Trail**: Immutable logs with timestamps

### Authentication & Authorization

- **JWT**: Stateless tokens with RS256 signature
- **Session Store**: Redis with TTL
- **Password Hashing**: bcrypt with cost factor 12
- **MFA**: Ready for TOTP implementation
- **RBAC**: Role-based access control via middleware

## Monitoring & Observability

### Metrics

- **Prometheus** endpoints: `/metrics` (port 9090)
- Backend: Request latency, throughput, errors
- Database: Query performance, connection pool
- Cache: Hit rates, memory usage
- Infrastructure: CPU, memory, disk

### Logging

- **Format**: JSON for structured logging
- **Level**: debug (dev), info (prod)
- **Aggregation**: Stdout for container orchestration
- **Rotation**: Handled by container runtime
- **Audit**: Separate table for compliance

### Health Checks

- **Liveness**: Container alive (basic endpoint)
- **Readiness**: Ready to serve traffic (dependencies check)
- **Startup**: Allow graceful startup (30s)
- **Kubernetes**: Integrated with kubelet

### Distributed Tracing

- **Ready for**: Jaeger, Zipkin integration
- **Trace ID**: Correlation across services
- **Spans**: Request lifecycle tracking

## Scalability

### Horizontal Scaling

- **Stateless design**: Services can scale independently
- **Load balancing**: Kubernetes service discovery
- **Connection pooling**: Database connection reuse
- **Cache distribution**: Redis cluster ready

### Vertical Scaling

- **Resource limits**: Prevent resource contention
- **HPA**: Automatic response to demand
- **Memory management**: GC optimization
- **Database optimization**: Query performance

## Disaster Recovery

### RTO/RPO

- **RTO**: 15 minutes (automated failover)
- **RPO**: 1 hour (backup frequency)

### Backup Strategy

- **Database**: Daily pg_dump to S3
- **Retention**: 30 days minimum
- **Verification**: Integrity checks on backup
- **Restore testing**: Monthly restore drills

### High Availability

- **Multi-replica**: Backend, Frontend
- **Stateless design**: Easy pod restart
- **Persistent storage**: PVC for databases
- **Failover**: Automatic via Kubernetes

## Performance Targets

- **API Response Time**: p95 < 200ms
- **Frontend Load**: p95 < 2s (First Contentful Paint)
- **Throughput**: 1000+ concurrent users
- **Database**: Sub-100ms queries (p95)
- **Cache Hit Rate**: >80%

## Compliance & Standards

- **SOC 2 Type II**: Security, availability, integrity
- **GDPR**: Data protection and privacy
- **Audit Trail**: Immutable record of changes
- **Encryption**: AES-256 at rest, TLS 1.3 in transit
- **Access Control**: RBAC with audit logging
