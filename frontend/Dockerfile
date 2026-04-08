# Frontend Multi-stage Dockerfile - Next.js HCU Platform
# Stage 1: Builder
FROM node:20-alpine AS builder

WORKDIR /build

# Install system dependencies
RUN apk add --no-cache python3 make g++

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# Build Next.js application with standalone output
RUN npm run build

# Stage 2: Production
FROM node:20-alpine

WORKDIR /app

# Install dumb-init and curl for health checks
RUN apk add --no-cache dumb-init curl

# Create non-root user
RUN addgroup -g 1001 nodejs && \
    adduser -S -u 1001 -G nodejs nodejs

# Copy only necessary files from builder
COPY --from=builder --chown=nodejs:nodejs /build/.next/standalone ./
COPY --from=builder --chown=nodejs:nodejs /build/.next/static ./.next/static
COPY --from=builder --chown=nodejs:nodejs /build/public ./public
COPY --from=builder --chown=nodejs:nodejs /build/package*.json ./

# Install only production dependencies
RUN npm install --legacy-peer-deps --only=production && \
    npm cache clean --force

# Switch to non-root user
USER nodejs

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
    CMD curl -f http://localhost:3000 || exit 1

# Expose port
EXPOSE 3000

# Use dumb-init to handle signals
ENTRYPOINT ["/sbin/dumb-init", "--"]

# Start Next.js application
CMD ["node", "server.js"]
