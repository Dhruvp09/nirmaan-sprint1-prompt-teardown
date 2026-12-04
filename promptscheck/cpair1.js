// gstin.js: Node.js 20+, zero dependencies
'use strict';

const CHARSET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// State / UT codes 01-38, plus 97 (Other Territory) and 99 (Centre Jurisdiction)
const VALID_STATE_CODES = new Set([
  ...Array.from({ length: 38 }, (_, i) => String(i + 1).padStart(2, '0')),
  '97',
  '99',
]);

// 2-digit state | PAN (5 letters, 4 digits, 1 letter) | entity no. (1-9 or A-Z) | 'Z' | checksum
const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Computes the GSTIN check character (Luhn mod 36) for the first 14 characters. */
function computeChecksumChar(first14) {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const value = CHARSET.indexOf(first14[i]);
    const product = value * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return CHARSET[(36 - (sum % 36)) % 36];
}

/**
 * Validates an Indian GSTIN: length, structure, state code, and checksum.
 * Input is trimmed and upper-cased before validation.
 * @param {unknown} input
 * @returns {boolean}
 */
function isValidGSTIN(input) {
  if (typeof input !== 'string') return false;

  const gstin = input.trim().toUpperCase();

  if (gstin.length !== 15) return false;
  if (!GSTIN_PATTERN.test(gstin)) return false;
  if (!VALID_STATE_CODES.has(gstin.slice(0, 2))) return false;

  return computeChecksumChar(gstin.slice(0, 14)) === gstin[14];
}

module.exports = { isValidGSTIN };

// ---------- Tests (run with: node gstin.js) ----------
if (require.main === module) {
  const assert = require('node:assert/strict');

  const tests = [
    ['valid GSTIN (Maharashtra)',        '27AAPFU0939F1ZV', true],
    ['valid GSTIN (Gujarat)',            '24AAACC1206D1ZM', true],
    ['valid, lowercase with whitespace', ' 27aapfu0939f1zv ', true],
    ['wrong length (14 chars)',          '27AAPFU0939F1Z',  false],
    ['wrong length (16 chars)',          '27AAPFU0939F1ZVX', false],
    ['invalid state code (00)',          '00AAPFU0939F1ZV', false],
    ['invalid state code (40)',          '40AAPFU0939F1ZV', false],
    ['bad checksum',                     '27AAPFU0939F1ZA', false],
    ['14th char is not "Z"',             '27AAPFU0939F1AV', false],
    ['non-string input',                 null,              false],
  ];

  for (const [name, input, expected] of tests) {
    assert.equal(isValidGSTIN(input), expected, `FAILED: ${name}`);
    console.log(`✓ ${name}`);
  }
  console.log('\nAll tests passed.');
}