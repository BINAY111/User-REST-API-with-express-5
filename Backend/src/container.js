
import { config } from './config/env.js';
import { createPool } from './db/pool.js';
import { createRedis } from './redis.js';

import { AuthController } from './controllers/auth.controller.js';
import { AvatarController } from './controllers/avatar.controller.js';
import { UsersController } from './controllers/users.controller.js';

import { createAuthenticate } from './middleware/authenticate.js';
import {
  apiRateLimit,
  authRateLimit,
  corsPolicy,
  securityHeaders,
  verifyOrigin,
} from './middleware/security.js';

import { createImageUpload } from './middleware/upload.js';

import { RefreshTokensRepository } from './repositories/refresh-tokens.repository.js';
import { UsersRepository } from './repositories/users.repository.js';

import { AuthService } from './services/auth.service.js';
import { AvatarService } from './services/avatar.service.js';
import { GithubOAuthClient } from './services/github-oauth.client.js';
import { ImageService } from './services/image.service.js';
import { TokenService } from './services/token.service.js';
import { UsersService } from './services/users.service.js';

import { LocalDiskStorage } from './storage/local-disk.storage.js';
import { S3Storage } from './storage/s3.storage.js';

// Pick the storage implementation from config.
function createStorage(uploads) {
  if (uploads.driver === 's3') return new S3Storage(config.s3);

  return new LocalDiskStorage({
    dir: uploads.localDir,
    publicBaseUrl: uploads.publicBaseUrl,
  });
}

// Composition root.
export function createContainer(overrides = {}) {

  // 1. Create PostgreSQL connection pool
  const pool = overrides.pool ?? createPool();

  // 2. Create PostgreSQL users repository
  const usersRepository =
    overrides.usersRepository ?? new UsersRepository(pool);

  // 3. Create Redis connection
  const redis = overrides.redis ?? createRedis();

  // 4. Create Redis refresh-token repository
  const refreshTokensRepository =
    overrides.refreshTokensRepository ??
    new RefreshTokensRepository(redis);

  // 5. Create services
  const usersService =
    overrides.usersService ??
    new UsersService(usersRepository, {
      hash: overrides.hashPassword,
      verify: overrides.verifyPassword,
    });

  const tokenService =
    overrides.tokenService ??
    new TokenService(
      refreshTokensRepository,
      redis,
      { ...config.auth, ...overrides.auth },
    );

  const authService = new AuthService(usersService, tokenService);

  const githubClient = new GithubOAuthClient(
    { ...config.github, ...overrides.github },
    { fetch: overrides.fetch },
  );

  // 6. Configure file storage
  const uploads = { ...config.uploads, ...overrides.uploads };

  const storage = overrides.storage ?? createStorage(uploads);

  const avatarService = new AvatarService(
    usersService,
    new ImageService(),
    storage,
    { maxBytes: uploads.maxBytes },
  );

  // 7. Configure security
  const security = { ...config.security, ...overrides.security };

  // 8. Return dependencies
  return {
    pool,
    redis,
    usersRepository,
    refreshTokensRepository,
    usersService,
    tokenService,
    authService,
    githubClient,

    authenticate: createAuthenticate(tokenService),

    usersController: new UsersController(usersService),
    authController: new AuthController(
      authService,
      usersService,
      githubClient,
    ),

    storage,
    uploads,
    avatarService,
    avatarController: new AvatarController(avatarService),

    avatarUpload: createImageUpload({
      fieldName: 'avatar',
      maxBytes: uploads.maxBytes,
    }),

    // Security middleware
    security,
    securityHeaders: securityHeaders(),
    corsPolicy: corsPolicy(security.corsOrigins),
    verifyOrigin: verifyOrigin(security.corsOrigins),
    apiRateLimit: apiRateLimit(security.apiRateLimit),
    authRateLimit: authRateLimit(security.authRateLimit),
  };
}
