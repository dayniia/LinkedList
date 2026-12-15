import pino from "pino";
import type { Env } from "./env";

export function createLogger(env: Pick<Env, "NODE_ENV">) {
  const level =
    env.NODE_ENV === "test" ? "silent" : env.NODE_ENV === "production" ? "info" : "debug";

  return pino({
    level,
    ...(env.NODE_ENV === "development" ? { transport: { target: "pino-pretty" } } : {}),
  });
}

export type Logger = ReturnType<typeof createLogger>;
