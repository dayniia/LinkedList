import { Hono } from "hono";
import { pingDb, type Database } from "@linkedlist/db";

export type AppDeps = {
  db: Database;
};

export function createApp({ db }: AppDeps) {
  const app = new Hono();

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
