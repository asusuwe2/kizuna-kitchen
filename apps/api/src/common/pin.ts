import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const KEY_LENGTH = 32;

/** PIN disimpan sebagai hash scrypt: scrypt$salt$hash. */
export function hashPin(pin: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(pin, salt, KEY_LENGTH).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function isPinHash(value: string): boolean {
  return typeof value === 'string' && /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{64}$/.test(value);
}

export function verifyPin(pin: string, stored: string): boolean {
  if (!isPinHash(stored)) return false;
  const [, salt, hash] = stored.split('$');
  const expected = Buffer.from(hash!, 'hex');
  const candidate = scryptSync(pin, salt!, expected.length);
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}
