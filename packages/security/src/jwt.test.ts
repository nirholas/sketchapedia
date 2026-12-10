import { createHmac, randomBytes } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { SecurityError } from './errors.js';
import type { SecurityErrorReason } from './errors.js';
import { verifyJwt } from './jwt.js';

const NOW = 1_800_000_000;

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function sign(
  key: Uint8Array,
  claims: Record<string, unknown>,
  header: Record<string, unknown> = { alg: 'HS256', typ: 'JWT', kid: 'k1' },
): string {
  const signingInput = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(claims))}`;
  const mac = createHmac('sha256', key).update(signingInput).digest();
  return `${signingInput}.${b64url(mac)}`;
}

async function reasonOf(promise: Promise<unknown>): Promise<SecurityErrorReason> {
  try {
    await promise;
  } catch (err) {
    if (err instanceof SecurityError) return err.reason;
    throw err;
  }
  throw new Error('expected a SecurityError');
}

describe('verifyJwt', () => {
  const key = new Uint8Array(randomBytes(32));
  const keys = [{ kid: 'k1', key }];

  it('accepts a valid HS256 token and returns its claims', async () => {
    const token = sign(key, { sub: 'u1', exp: NOW + 600 });
    const claims = await verifyJwt(token, { keys, now: NOW });
    expect(claims.sub).toBe('u1');
  });

  it('rejects alg none', async () => {
    const header = b64url(JSON.stringify({ alg: 'none', typ: 'JWT', kid: 'k1' }));
    const payload = b64url(JSON.stringify({ sub: 'u1' }));
    expect(await reasonOf(verifyJwt(`${header}.${payload}.`, { keys, now: NOW }))).toBe(
      'jwt.algorithm_not_allowed',
    );
  });

  it('rejects asymmetric algorithms so a public key cannot be replayed as an HMAC secret', async () => {
    const token = sign(key, { sub: 'u1' }, { alg: 'RS256', typ: 'JWT', kid: 'k1' });
    expect(await reasonOf(verifyJwt(token, { keys, now: NOW }))).toBe('jwt.algorithm_not_allowed');
  });

  it('rejects a tampered payload', async () => {
    const [h, , s] = sign(key, { sub: 'u1' }).split('.') as [string, string, string];
    const forged = `${h}.${b64url(JSON.stringify({ sub: 'admin' }))}.${s}`;
    expect(await reasonOf(verifyJwt(forged, { keys, now: NOW }))).toBe('jwt.bad_signature');
  });

  it('rejects an expired token', async () => {
    const token = sign(key, { sub: 'u1', exp: NOW - 3600 });
    expect(await reasonOf(verifyJwt(token, { keys, now: NOW }))).toBe('jwt.expired');
  });

  it('refuses a key shorter than 256 bits even when the signature matches', async () => {
    const weak = new Uint8Array(randomBytes(16));
    const token = sign(weak, { sub: 'u1', exp: NOW + 600 });
    expect(await reasonOf(verifyJwt(token, { keys: [{ kid: 'k1', key: weak }], now: NOW }))).toBe(
      'jwt.weak_key',
    );
  });
});
