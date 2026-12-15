
import { unauthorized } from "../utils/http-error.js";

// Authentication = "WHO are you?"
// Reads "Authorization: Bearer <accessToken>"
// Checks JWT validity and Redis denylist.
export function createAuthenticate(tokenService) {
  return async function authenticate(req, res, next) {
    const [scheme, token] = (req.get("authorization") ?? "").split(" ");

    if (!/^Bearer$/i.test(scheme) || !token) {
      res.set("WWW-Authenticate", "Bearer");
      return next(unauthorized("Missing Bearer access token"));
    }

    try {
      // Step 1: Verify JWT.
      const user = tokenService.verifyAccessToken(token);

      // Step 2: Check whether the access token has been revoked.
      if (await tokenService.isAccessTokenDenied(user.jti)) {
        throw unauthorized("Access token revoked");
      }

      // Step 3: Set authenticated user information.
      req.user = {
        id: user.id,
        role: user.role,
      };

      return next();
    } catch (err) {
      res.set("WWW-Authenticate", 'Bearer error="invalid_token"');
      return next(err);
    }
  };
}
