
import { createHash, randomBytes, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { unauthorized } from "../utils/http-error.js";

const sha256 = (value) => createHash("sha256").update(value).digest("hex");

/**
 * Two kinds of token:
 *  - ACCESS token: a short-lived signed JWT (15 min).
 *  - REFRESH token: a long-lived random string (7 days).
 */
export class TokenService {
  constructor(
    refreshTokensRepository,
    redis,
    { jwtSecret, accessTokenTtlSeconds, refreshTokenTtlDays, issuer, audience },
  ) {
    this.refreshTokens = refreshTokensRepository;
    this.redis = redis;
    this.secret = jwtSecret;
    this.accessTokenTtlSeconds = accessTokenTtlSeconds;
    this.refreshTokenTtlMs = refreshTokenTtlDays * 24 * 60 * 60 * 1000;
    this.jwtOptions = { issuer, audience };
  }

  // Generate access token with a unique JWT ID.
  signAccessToken(user) {
    return jwt.sign({ role: user.role }, this.secret, {
      ...this.jwtOptions,
      subject: user.id,
      jwtid: randomUUID(),
      algorithm: "HS256",
      expiresIn: this.accessTokenTtlSeconds,
    });
  }

  // Verify access token and return its payload details.
  verifyAccessToken(token) {
    try {
      const payload = jwt.verify(token, this.secret, {
        ...this.jwtOptions,
        algorithms: ["HS256"],
      });

      return {
        id: payload.sub,
        role: payload.role,
        jti: payload.jti,
        exp: payload.exp,
      };
    } catch (err) {
      throw unauthorized(
        err.name === "TokenExpiredError"
          ? "Access token expired"
          : "Invalid access token",
      );
    }
  }

  // Create Redis key for a denied access token.
  denyKey(jti) {
    return `access:deny:${jti}`;
  }

  // Store a revoked access token's JWT ID in Redis.
  async denylistAccessToken(accessToken) {
    if (!accessToken) return;

    let payload;

    try {
      payload = jwt.verify(accessToken, this.secret, {
        ...this.jwtOptions,
        algorithms: ["HS256"],
        ignoreExpiration: false,
      });
    } catch {
      return; // Already invalid or expired.
    }

    if (!payload.jti || !payload.exp) return;

    const ttl = Math.max(
      1,
      payload.exp - Math.floor(Date.now() / 1000),
    );

    await this.redis.set(
      this.denyKey(payload.jti),
      "1",
      "EX",
      ttl,
    );
  }

  // Check whether an access token has been revoked.
  async isAccessTokenDenied(jti) {
    if (!jti) return false;

    return (await this.redis.exists(this.denyKey(jti))) === 1;
  }

  // Create refresh token.
  async issueRefreshToken(userId, familyId = randomUUID()) {
    const token = randomBytes(32).toString("base64url");

    const row = await this.refreshTokens.create({
      userId,
      tokenHash: sha256(token),
      familyId,
      expiresAt: new Date(Date.now() + this.refreshTokenTtlMs).toISOString(),
      revokedAt: null,
      replacedBy: null,
    });

    return { token, id: row.id, expiresAt: row.expiresAt };
  }

  // Refresh-token rotation with reuse detection.
  async rotateRefreshToken(token) {
    const row = token
      ? await this.refreshTokens.findByHash(sha256(token))
      : null;

    if (!row) throw unauthorized("Invalid refresh token");

    if (row.revokedAt) {
      await this.refreshTokens.revokeFamily(row.familyId);
      throw unauthorized("Refresh token reuse detected — please log in again");
    }

    if (new Date(row.expiresAt) <= new Date()) {
      throw unauthorized("Refresh token expired");
    }

    const next = await this.issueRefreshToken(row.userId, row.familyId);

    await this.refreshTokens.update(row.id, {
      revokedAt: new Date().toISOString(),
      replacedBy: next.id,
    });

    return { userId: row.userId, refresh: next };
  }

  // Revoke refresh-token family during logout.
  async revokeRefreshToken(token) {
    const row = token
      ? await this.refreshTokens.findByHash(sha256(token))
      : null;

    if (row) await this.refreshTokens.revokeFamily(row.familyId);
  }

  // Revoke all refresh tokens belonging to a user.
  revokeAllForUser(userId) {
    return this.refreshTokens.revokeAllForUser(userId);
  }
}
