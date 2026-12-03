import "server-only";
import bcrypt from "bcryptjs";

const ROUNDS = 12;

export function hashPassword(password: string) {
  return bcrypt.hash(password, ROUNDS);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

/** Small helper for the seed script (avoids importing server-only). */
export function hashPasswordSync(password: string) {
  return bcrypt.hashSync(password, ROUNDS);
}
