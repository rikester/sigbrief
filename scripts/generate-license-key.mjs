#!/usr/bin/env node
/**
 * Mint a cryptographically signed SigBrief Pro license key (SBPRO-XXXXXX-XXXXXXXX).
 * Usage:
 *   $env:LICENSE_SIGNING_SECRET="your-secret"; node scripts/generate-license-key.mjs [count]
 */
import crypto from 'node:crypto';
import { computeLicenseSignature } from '../worker/scan-core.js';

const secret = process.env.LICENSE_SIGNING_SECRET;
if (!secret) {
  console.error('Set LICENSE_SIGNING_SECRET environment variable first.');
  process.exit(1);
}

const count = Math.max(1, Math.min(50, Number(process.argv[2] || 1)));
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function seg(len = 6) {
  const bytes = crypto.randomBytes(len);
  let s = '';
  for (let i = 0; i < len; i += 1) s += alphabet[bytes[i] % alphabet.length];
  return s;
}

for (let i = 0; i < count; i += 1) {
  const code = seg(6);
  const sig = await computeLicenseSignature(code, secret);
  console.log(`SBPRO-${code}-${sig}`);
}
