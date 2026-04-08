#!/bin/bash
set -e

# HCU Platform Secret Generation Script
# Generates cryptographically secure secrets for production deployment

echo "==== HCU Platform Secret Generation ===="
echo "Generating production secrets..."
echo ""

# Function to generate random strings
generate_random_string() {
    local length="${1:-32}"
    openssl rand -base64 "$length" | tr -d '\n' | head -c "$length"
}

# Function to generate random hex string
generate_random_hex() {
    local length="${1:-64}"
    openssl rand -hex "$((length / 2))"
}

# Create output file
OUTPUT_FILE="${OUTPUT_FILE:-.env.secrets}"
SECRETS_FILE="${SECRETS_FILE:-kubernetes/secrets-generated.yaml}"

echo "Generating secrets..."
echo ""

# Database Secrets
DB_USER="hcu_user"
DB_PASSWORD=$(generate_random_string 32)
POSTGRES_INIT_ARGS="'-c log_statement=all'"

echo "Database Credentials:"
echo "  Username: $DB_USER"
echo "  Password: [GENERATED]"
echo ""

# Redis Secrets
REDIS_PASSWORD=$(generate_random_string 32)
echo "Redis Credentials:"
echo "  Password: [GENERATED]"
echo ""

# JWT Secrets
JWT_SECRET=$(generate_random_hex 128)
JWT_EXPIRATION="3600"
JWT_REFRESH_EXPIRATION="86400"
echo "JWT Configuration:"
echo "  Secret: [GENERATED]"
echo "  Expiration: $JWT_EXPIRATION seconds"
echo "  Refresh Expiration: $JWT_REFRESH_EXPIRATION seconds"
echo ""

# API Keys
API_KEY_INTERNAL=$(generate_random_hex 64)
API_KEY_EXTERNAL=$(generate_random_hex 64)
echo "API Keys:"
echo "  Internal API Key: [GENERATED]"
echo "  External API Key: [GENERATED]"
echo ""

# SMTP Credentials
SMTP_USERNAME="apikey"
SMTP_PASSWORD=$(generate_random_string 32)
echo "SMTP Credentials:"
echo "  Username: $SMTP_USERNAME"
echo "  Password: [GENERATED]"
echo ""

# Encryption Keys
ENCRYPTION_KEY=$(generate_random_hex 64)  # 32 bytes = 64 hex chars
echo "Encryption Keys:"
echo "  Encryption Key (AES-256): [GENERATED]"
echo ""

# Storage Credentials
STORAGE_ACCESS_KEY=$(generate_random_hex 40)
STORAGE_SECRET_KEY=$(generate_random_hex 64)
echo "Storage Credentials:"
echo "  Access Key: [GENERATED]"
echo "  Secret Key: [GENERATED]"
echo ""

# Create .env.secrets file
echo "Creating $OUTPUT_FILE..."
cat > "$OUTPUT_FILE" << EOF
# HCU Platform Secrets - Generated on $(date '+%Y-%m-%d %H:%M:%S')
# DO NOT COMMIT THIS FILE TO VERSION CONTROL
# Use strong, unique values for production

# Database
DATABASE_USER=$DB_USER
DATABASE_PASSWORD=$DB_PASSWORD

# Redis
REDIS_PASSWORD=$REDIS_PASSWORD

# JWT
JWT_SECRET=$JWT_SECRET
JWT_EXPIRATION=$JWT_EXPIRATION
JWT_REFRESH_EXPIRATION=$JWT_REFRESH_EXPIRATION

# API Keys
API_KEY_INTERNAL=$API_KEY_INTERNAL
API_KEY_EXTERNAL=$API_KEY_EXTERNAL

# SMTP
SMTP_USERNAME=$SMTP_USERNAME
SMTP_PASSWORD=$SMTP_PASSWORD

# Encryption
ENCRYPTION_KEY=$ENCRYPTION_KEY

# Storage
STORAGE_ACCESS_KEY=$STORAGE_ACCESS_KEY
STORAGE_SECRET_KEY=$STORAGE_SECRET_KEY

# Additional Secrets (generate as needed)
# SENTRY_DSN=
# SLACK_WEBHOOK_URL=
# STRIPE_SECRET_KEY=
# STRIPE_PUBLISHABLE_KEY=
EOF

echo "Created: $OUTPUT_FILE"
echo ""

# Create Kubernetes Secrets manifest
echo "Creating $SECRETS_FILE..."
mkdir -p "$(dirname "$SECRETS_FILE")"

cat > "$SECRETS_FILE" << EOF
---
apiVersion: v1
kind: Secret
metadata:
  name: hcu-secrets
  namespace: hcu-system
  labels:
    app: hcu-platform
    component: secrets
type: Opaque
stringData:
  # Database Credentials
  database-user: "$DB_USER"
  database-password: "$DB_PASSWORD"

  # Redis Credentials
  redis-password: "$REDIS_PASSWORD"

  # JWT Secret
  jwt-secret: "$JWT_SECRET"

  # API Keys
  api-key-internal: "$API_KEY_INTERNAL"
  api-key-external: "$API_KEY_EXTERNAL"

  # SMTP Credentials
  smtp-username: "$SMTP_USERNAME"
  smtp-password: "$SMTP_PASSWORD"

  # Encryption Keys
  encryption-key: "$ENCRYPTION_KEY"

  # Storage Credentials
  storage-access-key: "$STORAGE_ACCESS_KEY"
  storage-secret-key: "$STORAGE_SECRET_KEY"
EOF

echo "Created: $SECRETS_FILE"
echo ""

# Generate instructions for kubectl
echo "Creating kubernetes/secrets-kubectl.sh..."
cat > "kubernetes/secrets-kubectl.sh" << 'EOF'
#!/bin/bash
set -e

# Apply secrets to Kubernetes cluster
kubectl apply -f kubernetes/secrets-generated.yaml -n hcu-system

# Verify
kubectl get secrets -n hcu-system

echo "Secrets applied successfully!"
EOF

chmod +x "kubernetes/secrets-kubectl.sh"
echo "Created: kubernetes/secrets-kubectl.sh"
echo ""

# Security recommendations
echo "==== Security Recommendations ===="
echo "1. Store $OUTPUT_FILE securely (use a secrets manager)"
echo "2. Never commit secrets to version control"
echo "3. For Kubernetes:"
echo "   - Use external secret managers (Vault, AWS Secrets Manager, Azure Key Vault)"
echo "   - Or use sealed-secrets or kustomize for encryption"
echo "   - Apply secrets with: kubectl apply -f $SECRETS_FILE"
echo "4. Rotate secrets regularly (at least every 90 days)"
echo "5. Use strong, unique values for each environment"
echo "6. Audit access to secrets"
echo "7. Enable encryption at rest for secret storage"
echo ""

# Docker Compose .env file
echo "Creating .env file for Docker Compose..."
cat > ".env" << EOF
# Docker Compose Environment Variables

# PostgreSQL
POSTGRES_USER=$DB_USER
POSTGRES_PASSWORD=$DB_PASSWORD
POSTGRES_DB=hcu_registry
POSTGRES_PORT=5432

# Redis
REDIS_PASSWORD=$REDIS_PASSWORD
REDIS_PORT=6379

# Backend
JWT_SECRET=$JWT_SECRET
JWT_EXPIRATION=$JWT_EXPIRATION
API_CORS_ORIGINS=http://localhost:3001,http://localhost
LOG_LEVEL=info

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3000

# Ports
BACKEND_PORT=3000
FRONTEND_PORT=3001

# Environment
NODE_ENV=development
LOG_LEVEL=debug
EOF

echo "Created: .env"
echo ""

echo "==== Secrets Generation Complete ===="
echo ""
echo "Next steps:"
echo "1. Review and verify secrets in: $OUTPUT_FILE"
echo "2. Store $OUTPUT_FILE securely"
echo "3. For Docker Compose:"
echo "   - The generated .env file is ready to use"
echo "   - Run: docker-compose up"
echo "4. For Kubernetes:"
echo "   - Apply secrets: bash kubernetes/secrets-kubectl.sh"
echo "   - Or manually: kubectl apply -f $SECRETS_FILE"
echo ""
echo "IMPORTANT: Keep secrets confidential and rotate them regularly!"
