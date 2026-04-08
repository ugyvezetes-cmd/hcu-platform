export interface AppConfig {
  port: number;
  environment: string;
  apiVersion: string;
  logLevel: string;
  corsOrigin: string;
  corsCredentials: boolean;
  bcryptRounds: number;
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  auditLogRetentionDays: number;
}

export const appConfig = (): AppConfig => ({
  port: parseInt(process.env.PORT || '3000', 10),
  environment: process.env.NODE_ENV || 'development',
  apiVersion: process.env.API_VERSION || 'v1',
  logLevel: process.env.LOG_LEVEL || 'debug',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  corsCredentials: process.env.CORS_CREDENTIALS === 'true',
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
  rateLimitWindowMs: parseInt(
    process.env.RATE_LIMIT_WINDOW_MS || '900000',
    10,
  ),
  rateLimitMaxRequests: parseInt(
    process.env.RATE_LIMIT_MAX_REQUESTS || '100',
    10,
  ),
  auditLogRetentionDays: parseInt(
    process.env.AUDIT_LOG_RETENTION_DAYS || '90',
    10,
  ),
});
