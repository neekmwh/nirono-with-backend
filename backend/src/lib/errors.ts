export type ErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "PAYLOAD_TOO_LARGE"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

/** Error whose message is safe to show to API clients. */
export class AppError extends Error {
  constructor(
    public readonly status: 400 | 401 | 403 | 404 | 409 | 413 | 422 | 429 | 500,
    public readonly code: ErrorCode,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const badRequest = (m = "Bad request", d?: unknown) => new AppError(400, "BAD_REQUEST", m, d);
export const unauthenticated = (m = "Authentication required") => new AppError(401, "UNAUTHENTICATED", m);
export const forbidden = (m = "You do not have permission to perform this action") => new AppError(403, "FORBIDDEN", m);
export const notFound = (m = "Resource not found") => new AppError(404, "NOT_FOUND", m);
export const conflict = (m: string, d?: unknown) => new AppError(409, "CONFLICT", m, d);
export const validation = (d: unknown) => new AppError(422, "VALIDATION_ERROR", "Request validation failed", d);
export const rateLimited = (m = "Too many requests, please try again later") => new AppError(429, "RATE_LIMITED", m);
