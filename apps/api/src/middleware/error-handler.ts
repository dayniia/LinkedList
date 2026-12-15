import type { ErrorHandler, NotFoundHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { AppError } from "../errors";
import type { Logger } from "../logger";
import type { AppEnv } from "../types";

export const createErrorHandler =
  (logger: Logger): ErrorHandler<AppEnv> =>
  (err, c) => {
    const requestId = c.get("requestId");

    // 1. Errors we threw on purpose
    if (err instanceof AppError) {
      return c.json(
        { error: { code: err.code, message: err.message, details: err.details, requestId } },
        err.status,
      );
    }

    // 2. Errors raised by Hono itself (for example, malformed JSON)
    if (err instanceof HTTPException) {
      return c.json({ error: { code: "HTTP_ERROR", message: err.message, requestId } }, err.status);
    }

    // 3. Anything else is a bug: log everything, tell the client nothing
    logger.error({ err, requestId }, "unhandled error");
    return c.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong", requestId } },
      500,
    );
  };

export const notFoundHandler: NotFoundHandler<AppEnv> = (c) =>
  c.json(
    {
      error: {
        code: "NOT_FOUND",
        message: `Route ${c.req.method} ${c.req.path} not found`,
        requestId: c.get("requestId"),
      },
    },
    404,
  );
