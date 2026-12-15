
// Orchestrates login flows. Knows nothing about HTTP or cookies.
export class AuthService {
  constructor(usersService, tokenService) {
    this.users = usersService;
    this.tokens = tokenService;
  }

  async #session(user) {
    const refresh = await this.tokens.issueRefreshToken(user.id);
    return {
      user,
      accessToken: this.tokens.signAccessToken(user),
      refresh,
    };
  }

  async register(data) {
    return this.#session(await this.users.create(data));
  }

  async login(email, password) {
    return this.#session(await this.users.verifyCredentials(email, password));
  }

  async loginWithGithub(profile) {
    return this.#session(await this.users.findOrCreateFromGithub(profile));
  }

  async refresh(refreshToken) {
    const { userId, refresh } =
      await this.tokens.rotateRefreshToken(refreshToken);

    const user = await this.users.getById(userId);

    return {
      user,
      accessToken: this.tokens.signAccessToken(user),
      refresh,
    };
  }

  // Revoke both refresh and access tokens during logout.
  async logout({ refreshToken, accessToken }) {
    await this.tokens.revokeRefreshToken(refreshToken);
    await this.tokens.denylistAccessToken(accessToken);
  }

  // Change password and revoke the current session.
  async changePassword(userId, currentPassword, newPassword, accessToken) {
    await this.users.changePassword(userId, currentPassword, newPassword);

    await this.tokens.revokeAllForUser(userId);
    await this.tokens.denylistAccessToken(accessToken);
  }
}
