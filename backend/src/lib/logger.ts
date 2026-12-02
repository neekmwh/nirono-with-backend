import pino from "pino";
import { env, isProd } from "../config/env.js";

export const logger = pino({
  level: env.NODE_ENV === "test" ? "silent" : env.LOG_LEVEL,
  // Defense in depth: never let credentials reach the logs.
  redact: {
    paths: [
      "password", "*.password", "passwordHash", "*.passwordHash", "token", "*.token", "newPassword", "*.newPassword",
      "req.headers.cookie", "req.headers.authorization", "headers.cookie", "headers.authorization",
    ],
    censor: "[REDACTED]",
  },
  ...(isProd || env.NODE_ENV === "test" ? {} : { transport: { target: "pino-pretty", options: { colorize: true } } }),
});
