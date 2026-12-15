import { Hono } from "hono";
import { pingDb, type Database } from "@linkedlist/db";
import type { Logger } from "./logger";
import { createErrorHandler, notFoundHandler } from "./middleware/error-handler";
import { requestIdMiddleware } from "./middleware/request-id";
import { requestLogger } from "./middleware/request-logger";
import type { AppEnv } from "./types";

export type AppDeps = {
  db: Database;
  logger: Logger;
};

export function createApp({ db, logger }: AppDeps) {
  const app = new Hono<AppEnv>();

  // Middleware: order matters, these only affect routes registered after them
  app.use("*", requestIdMiddleware);
  app.use("*", requestLogger(logger));

  app.onError(createErrorHandler(logger));
  app.notFound(notFoundHandler);

  // Liveness: is the process up?
  app.get("/health", (c) => c.json({ status: "ok" }));

  // Readiness: can we reach the database?
  app.get("/health/ready", async (c) => {
    try {
      await pingDb(db);
      return c.json({ status: "ready" });
    } catch {
      return c.json({ status: "unavailable" }, 503);
    }
  });

  return app;
}
