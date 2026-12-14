/**
 * Frontend-Only Demo Authentication Utilities
 *
 * Note: This application runs entirely in the browser using LocalStorage.
 * Passwords are encoded using a deterministic salted digest helper so plain-text
 * passwords are never stored in LocalStorage records. This is strictly a frontend
 * prototype authentication mechanism and does not represent production cryptographic security.
 */

const DEMO_SALT = 'northstar_ems_demo_v1_salt';

export function hashDemoPassword(plainText: string): string {
  const input = `${DEMO_SALT}:${plainText}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }

  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);

  const partA = (h2 >>> 0).toString(16).padStart(8, '0');
  const partB = (h1 >>> 0).toString(16).padStart(8, '0');
  return `demo_digest_${partA}${partB}`;
}

export function verifyDemoPassword(plainText: string, storedHash: string): boolean {
  return hashDemoPassword(plainText) === storedHash;
}
