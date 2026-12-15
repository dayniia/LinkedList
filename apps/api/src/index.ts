import { serve } from "@hono/node-server";
import { createDb } from "@linkedlist/db";
import { createApp } from "./app";
import { loadEnv } from "./env";
import { createLogger } from "./logger";

const env = loadEnv();
const logger = createLogger(env);
const { db, pool } = createDb(env.DATABASE_URL);
const app = createApp({ db, logger });

const server = serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  logger.info(`API listening on http://localhost:${info.port}`);
});

// Graceful shutdown: stop accepting requests, then close database connections
const shutdown = async () => {
  logger.info("shutting down");
  server.close();
  await pool.end();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
