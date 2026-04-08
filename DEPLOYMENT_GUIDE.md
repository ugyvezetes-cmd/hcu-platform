# HCU Platform Deployment Guide

A comprehensive guide for deploying the HCU (Hungarian Carbon Unit) carbon credit certification platform to production environments.

## Table of Contents

- [Quick Start](#quick-start)
- [Docker Compose Deployment](#docker-compose-deployment)
- [Kubernetes Deployment](#kubernetes-deployment)
- [Security Configuration](#security-configuration)
- [Monitoring and Maintenance](#monitoring-and-maintenance)
- [Troubleshooting](#troubleshooting)

## Quick Start

### Prerequisites

- Docker & Docker Compose 3.9+
- Node.js 20 LTS
- PostgreSQL 16 (for local development)
- Redis 7+ (for caching)
- Kubernetes 1.28+ (for production)
- kubectl configured with cluster access

### Local Development

```bash
# Generate secrets
./scripts/generate-secrets.sh

# Start services with development overrides
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up

# Run database migrations
docker-compose exec backend npm run typeorm migration:run

# Access services
# Frontend: http://localhost:3001
# Backend: http://localhost:3000
# API Docs: http://localhost:3000/api/docs
```

## Docker Compose Deployment

### Production Stack

The `docker-compose.yml` defines a complete stack:

- **PostgreSQL 16**: Database with persistence and health checks
- **Redis 7**: In-memory cache with AOF persistence
- **Backend (NestJS)**: API server with health probes
- **Frontend (Next.js)**: Web application
- **Nginx**: Reverse proxy with SSL/TLS termination

### Configuration

1. **Create `.env` file**:
```bash
./scripts/generate-secrets.sh
```

2. **Customize environment variables**:
```bash
cp .env .env.local
# Edit .env.local with your values
```

3. **Configure SSL certificates** (optional):
```bash
mkdir -p nginx/certs
# Place your certificates in nginx/certs/
# cert.pem - certificate
# key.pem - private key
```

4. **Start services**:
```bash
docker-compose up -d
```

### Monitoring

```bash
# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# Health check
./scripts/health-check.sh

# Container status
docker-compose ps
```

### Scaling

```bash
# Scale backend
docker-compose up -d --scale backend=3

# Note: Frontend, PostgreSQL, Redis, Nginx should remain at 1 replica
```

## Kubernetes Deployment

### Prerequisites

1. **Create namespace**:
```bash
kubectl create namespace hcu-system
```

2. **Generate secrets**:
```bash
./scripts/generate-secrets.sh
bash kubernetes/secrets-kubectl.sh
```

3. **Configure kubectl**:
```bash
export KUBECONFIG=~/.kube/config
kubectl get nodes
```

### Deployment Steps

1. **Apply namespace and ConfigMaps**:
```bash
kubectl apply -f kubernetes/namespace.yaml
kubectl apply -f kubernetes/configmaps/
```

2. **Create secrets**:
```bash
# Option 1: From generated file
kubectl apply -f kubernetes/secrets-generated.yaml

# Option 2: From command line
kubectl create secret generic hcu-secrets \
  --from-literal=database-password='...' \
  --from-literal=redis-password='...' \
  --from-literal=jwt-secret='...' \
  -n hcu-system
```

3. **Create image pull secrets**:
```bash
kubectl create secret docker-registry registry-credentials \
  --docker-server=hcu-registry.azurecr.io \
  --docker-username=username \
  --docker-password=password \
  -n hcu-system
```

4. **Deploy applications**:
```bash
# Deploy databases
kubectl apply -f kubernetes/deployments/postgres-statefulset.yaml
kubectl apply -f kubernetes/deployments/redis-deployment.yaml

# Wait for databases to be ready
kubectl wait --for=condition=ready pod -l app=postgres -n hcu-system --timeout=300s
kubectl wait --for=condition=ready pod -l app=redis -n hcu-system --timeout=300s

# Deploy applications
kubectl apply -f kubernetes/deployments/backend-deployment.yaml
kubectl apply -f kubernetes/deployments/frontend-deployment.yaml

# Deploy services
kubectl apply -f kubernetes/services/

# Deploy ingress
kubectl apply -f kubernetes/ingress.yaml

# Deploy network policies
kubectl apply -f kubernetes/network-policy.yaml

# Deploy autoscaling
kubectl apply -f kubernetes/hpa.yaml
```

5. **Wait for rollout**:
```bash
kubectl rollout status deployment/backend -n hcu-system
kubectl rollout status deployment/frontend -n hcu-system
```

6. **Verify deployment**:
```bash
kubectl get all -n hcu-system
kubectl get pvc -n hcu-system
kubectl get ingress -n hcu-system
```

### Monitoring Status

```bash
# Pod status
kubectl get pods -n hcu-system

# Deployment details
kubectl describe deployment backend -n hcu-system

# Pod logs
kubectl logs -f deployment/backend -n hcu-system

# Events
kubectl get events -n hcu-system --sort-by='.lastTimestamp'
```

## Security Configuration

### TLS/SSL

**For Docker Compose**:
1. Place certificates in `nginx/certs/`:
   - `cert.pem` - full certificate chain
   - `key.pem` - private key

2. Configure nginx in `nginx/conf.d/default.conf` with certificate paths

**For Kubernetes**:
- Uses cert-manager with Let's Encrypt
- Automatic certificate provisioning and renewal
- Configured in `kubernetes/ingress.yaml`

### Network Policies

Network policies restrict traffic:
- Default deny all
- Allow frontend ↔ backend communication
- Allow backend ↔ database/cache access
- Allow external ingress to frontend only
- Allow DNS for all pods

### Secrets Management

**Best Practices**:
1. Never commit secrets to git
2. Use external secret management:
   - HashiCorp Vault
   - AWS Secrets Manager
   - Azure Key Vault
   - Sealed Secrets
3. Rotate secrets every 90 days
4. Audit secret access

**Kubernetes Sealed Secrets**:
```bash
# Install sealed-secrets
kubectl apply -f https://github.com/bitnami-labs/sealed-secrets/releases/download/v0.24.0/sealed-secrets-v0.24.0.yaml

# Encrypt a secret
echo -n mypassword | kubectl create secret generic my-secret \
  --dry-run=client --from-file=password=/dev/stdin -o yaml | \
  kubeseal -f - > sealed-secret.yaml
```

## Monitoring and Maintenance

### Database Backups

**Automated backup**:
```bash
# Configure cron job
0 2 * * * /path/to/scripts/backup-db.sh 30

# With S3 upload
S3_BUCKET=my-backups ./scripts/backup-db.sh
```

**Manual backup**:
```bash
./scripts/backup-db.sh
```

**Restore from backup**:
```bash
# List available backups
ls backups/

# Restore specific backup
gunzip -c backups/hcu_backup_20240101_020000.sql.gz | \
  psql -h localhost -U hcu_user hcu_registry
```

### Health Checks

```bash
# Check all services
./scripts/health-check.sh

# Individual service checks
curl http://localhost:3000/health
curl http://localhost:3001/
pg_isready -h localhost -p 5432
redis-cli ping
```

### Log Aggregation

**Docker Compose**:
```bash
# View logs from all services
docker-compose logs --tail=100 -f

# Filter logs
docker-compose logs -f backend | grep ERROR
```

**Kubernetes**:
```bash
# Stream logs from all backend pods
kubectl logs -f -l app=hcu-backend -n hcu-system --all-containers=true

# Get logs from previous pod (if crashed)
kubectl logs --previous deployment/backend -n hcu-system

# Export logs
kubectl logs -f deployment/backend -n hcu-system > logs.txt
```

### Scaling

**Docker Compose**:
```bash
# Scale backend to 3 replicas
docker-compose up -d --scale backend=3
```

**Kubernetes**:
```bash
# Manual scaling
kubectl scale deployment backend --replicas=5 -n hcu-system

# Autoscaling (configured in hpa.yaml)
kubectl autoscale deployment backend --min=3 --max=10 --cpu-percent=70 -n hcu-system

# View HPA status
kubectl get hpa -n hcu-system
```

## Troubleshooting

### Common Issues

**Backend fails to start**:
```bash
# Check logs
docker-compose logs backend
kubectl logs deployment/backend -n hcu-system

# Verify environment variables
docker-compose exec backend printenv | grep DATABASE

# Check database connectivity
docker-compose exec backend psql -h postgres -U hcu_user -d hcu_registry -c "SELECT 1"
```

**Frontend can't reach API**:
```bash
# Check API URL
docker-compose exec frontend echo $NEXT_PUBLIC_API_URL
kubectl get configmap frontend-config -n hcu-system -o yaml

# Test connectivity
curl http://backend:3000/health
```

**Database connection issues**:
```bash
# Check PostgreSQL
docker-compose logs postgres
kubectl logs sts/postgres -n hcu-system

# Verify credentials
psql -h localhost -U hcu_user -d hcu_registry

# Check network connectivity
docker-compose exec backend nc -zv postgres 5432
kubectl exec -it pod/postgres-0 -n hcu-system -- psql -U hcu_user -d hcu_registry -c "SELECT 1"
```

**Persistent volume issues**:
```bash
# Check PVC status
kubectl get pvc -n hcu-system
kubectl describe pvc postgres-data-postgres-0 -n hcu-system

# Check storage class
kubectl get storageclass

# Resize PVC (if needed)
kubectl patch pvc postgres-data-postgres-0 -p '{"spec":{"resources":{"requests":{"storage":"100Gi"}}}}' -n hcu-system
```

### Performance Tuning

**Database**:
- Adjust `max_connections` in PostgreSQL config
- Enable query logging for analysis
- Set up indexes for frequently queried columns
- Monitor slow queries

**Cache**:
- Monitor Redis memory usage
- Set appropriate TTLs
- Use eviction policies (LRU)

**Application**:
- Enable compression (gzip)
- Optimize database queries
- Implement caching headers
- Monitor CPU and memory

### Disaster Recovery

**Database Restore**:
```bash
# Stop application
docker-compose stop backend frontend

# Restore from backup
gunzip -c backup.sql.gz | psql -h localhost -U hcu_user hcu_registry

# Start application
docker-compose start backend frontend
```

**Kubernetes Rollback**:
```bash
# View rollout history
kubectl rollout history deployment/backend -n hcu-system

# Rollback to previous version
kubectl rollout undo deployment/backend -n hcu-system

# Rollback to specific revision
kubectl rollout undo deployment/backend --to-revision=2 -n hcu-system
```

## Additional Resources

- [Docker Documentation](https://docs.docker.com)
- [Kubernetes Documentation](https://kubernetes.io/docs)
- [NestJS Documentation](https://docs.nestjs.com)
- [Next.js Documentation](https://nextjs.org/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)
- [Redis Documentation](https://redis.io/documentation)
- [Nginx Documentation](https://nginx.org/en/docs)

## Support and Contact

For issues and questions:
1. Check logs and error messages
2. Review this deployment guide
3. Consult framework-specific documentation
4. Contact platform administrators
