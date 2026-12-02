import { createHmac, randomBytes } from "node:crypto";
import { env } from "../config/env.js";

/** 256-bit opaque token, URL-safe. */
export const generateToken = () => randomBytes(32).toString("base64url");

/** Keyed hash: a DB leak alone is not enough to forge or replay tokens. */
export const hashToken = (token: string) => createHmac("sha256", env.SESSION_SECRET).update(token).digest("hex");
