import argon2 from "argon2";

const OPTS = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const; // OWASP-recommended floor

export const hashPassword = (plain: string) => argon2.hash(plain, OPTS);

export async function verifyPassword(hash: string, plain: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
}

let dummy: Promise<string> | undefined;
/** Verify against a throwaway hash so "unknown email" costs the same as "wrong password". */
export async function burnPasswordCheck(plain: string): Promise<void> {
  dummy ??= hashPassword("timing-equalizer-not-a-real-password");
  await verifyPassword(await dummy, plain);
}
