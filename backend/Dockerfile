# Backend Dockerfile - NestJS HCU Platform (runtime-transpile with tsx)
FROM node:20-alpine

WORKDIR /app

# System deps for native modules + signal handling
RUN apk add --no-cache python3 make g++ dumb-init curl

# Non-root user
RUN addgroup -g 1001 nodejs && \
    adduser -S -u 1001 -G nodejs nodejs

# Install dependencies
COPY package*.json ./
RUN npm install --legacy-peer-deps && \
    npm install --legacy-peer-deps tsx tsconfig-paths && \
    npm cache clean --force

# Copy source
COPY . .
RUN mkdir -p /app/logs /app/uploads && \
    chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:3001/health || exit 1

ENTRYPOINT ["/sbin/dumb-init", "--"]

# Run TypeScript directly via tsx (no build step, no type-checking)
CMD ["npx", "tsx", "-r", "tsconfig-paths/register", "src/main.ts"]
