
import { createApp } from "./app.js";
import { config } from "./config/env.js";
import { createContainer } from "./container.js";
import { bootstrapAdmin } from "./data/bootstrap-admin.js";
import { migrate } from "./db/migrate.js";

// Create dependency container
const container = createContainer();

// Run database migrations before using the database
await migrate(container.pool);

// Create default admin if it does not exist
await bootstrapAdmin(container.usersService, config.admin);

// Create Express application
const app = createApp(container);

// Start server
const server = app.listen(config.port, config.host, () => {
  console.log(
    `👤 Users API on http://${config.host}:${config.port} (${config.env}, pid ${process.pid})`,
  );

  if (!container.githubClient.isConfigured) {
    console.log(
      "ℹ️  GitHub login disabled (GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET not set)",
    );
  }
});

// Graceful shutdown
let isShuttingDown = false;

function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} received — shutting down`);

  const forceExitTimer = setTimeout(() => {
    console.error("Shutdown timed out");
    process.exit(1);
  }, 10_000);

  forceExitTimer.unref();

  server.close(async (serverError) => {
    try {
      if (serverError) throw serverError;

      console.log("HTTP server closed");

      await container.pool.end();
      console.log("PostgreSQL connection pool closed");

      await container.redis.quit();
      console.log("Redis connection closed");

      clearTimeout(forceExitTimer);
      console.log("Server shutdown complete");

      process.exit(0);
    } catch (err) {
      clearTimeout(forceExitTimer);
      console.error("Error during shutdown:", err);
      process.exit(1);
    }
  });

  server.closeIdleConnections();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

