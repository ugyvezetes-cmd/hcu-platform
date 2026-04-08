export interface JwtConfig {
  secret: string;
  expirationTime: number;
  refreshSecret: string;
  refreshExpirationTime: number;
}

export const jwtConfig = (): JwtConfig => ({
  secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  expirationTime: parseInt(process.env.JWT_EXPIRATION || '900', 10),
  refreshSecret:
    process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-production',
  refreshExpirationTime: parseInt(
    process.env.JWT_REFRESH_EXPIRATION || '604800',
    10,
  ),
});

export const jwtModuleConfig = () => ({
  secret: jwtConfig().secret,
  signOptions: {
    expiresIn: jwtConfig().expirationTime,
  },
});

export const jwtRefreshModuleConfig = () => ({
  secret: jwtConfig().refreshSecret,
  signOptions: {
    expiresIn: jwtConfig().refreshExpirationTime,
  },
});
