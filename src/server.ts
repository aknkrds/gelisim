import { config } from "./config";
import { createApp } from "./app";
import { pool, verifyDatabaseConnection } from "./db/pool";

async function main(): Promise<void> {
  try {
    await verifyDatabaseConnection();
  } catch (e) {
    process.stderr.write("Database connection failed. Backend will still start, but DB endpoints may fail.\n");
    process.stderr.write(String(e) + "\n");
  }

  const app = createApp();
  const server = app.listen(config.port, () => {
    process.stdout.write(`Server listening on http://localhost:${config.port}\n`);
  });

  const shutdown = async () => {
    server.close(() => {
      process.stdout.write("HTTP server stopped\n");
    });
    await pool.end();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

main().catch((err: unknown) => {
  process.stderr.write("Failed to start server\n");
  process.stderr.write(String(err) + "\n");
  process.exit(1);
});
