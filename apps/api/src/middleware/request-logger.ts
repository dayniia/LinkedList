import { performance } from "node:perf_hooks";
import { createMiddleware } from "hono/factory";
import type { Logger } from "../logger";
import type { AppEnv } from "../types";

export const requestLogger = (logger: Logger) =>
  createMiddleware<AppEnv>(async (c, next) => {
    const start = performance.now();
    await next();
    const durationMs = Math.round(performance.now() - start);

    logger.info(
      {
        requestId: c.get("requestId"),
        method: c.req.method,
        path: c.req.path,
        status: c.res.status,
        durationMs,
      },
      "request completed",
    );
  });
