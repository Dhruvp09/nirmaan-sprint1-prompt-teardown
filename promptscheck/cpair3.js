// indian-mobile.js: Node.js 20+, zero dependencies
'use strict';

// Optional prefix (+91 or 0) with an optional single space/hyphen after it,
// then 10 digits starting with 6-9.
const INDIAN_MOBILE_PATTERN = /^(?:(?:\+91|0)[ -]?)?[6-9]\d{9}$/;

/**
 * Returns true if `s` is a valid Indian mobile number.
 * Leading/trailing whitespace is ignored.
 * @param {unknown} s
 * @returns {boolean}
 */
function isIndianMobile(s) {
  if (typeof s !== 'string') return false;
  return INDIAN_MOBILE_PATTERN.test(s.trim());
}

module.exports = { isIndianMobile };

// ---------- Tests (run with: node indian-mobile.js) ----------
if (require.main === module) {
  const assert = require('node:assert/strict');

  const tests = [
    // Required cases
    ['plain 10 digits',              '9876543210',       true],
    ['+91 with space',               '+91 9876543210',   true],
    ['0 prefix',                     '09876543210',      true],
    ['+91 with hyphen',              '+91-9876543210',   true],
    ['invalid start digit (5)',      '5876543210',       false],
    ['too short (9 digits)',         '987654321',        false],

    // Extra edge cases
    ['surrounding whitespace',       '  9876543210  ',   true],
    ['0 prefix with hyphen',         '0-9876543210',     true],
    ['too long (11 digits, no prefix)', '98765432100',   false],
    ['+91 with invalid start digit', '+915876543210',    false],
    ['double separator',             '+91  9876543210',  false],
    ['separator inside the number',  '9876-543210',      false],
    ['empty string',                 '',                 false],
    ['non-string input',             9876543210,         false],
  ];

  for (const [name, input, expected] of tests) {
    assert.equal(isIndianMobile(input), expected, `FAILED: ${name} (${JSON.stringify(input)})`);
    console.log(`✓ ${name}`);
  }
  console.log('\nAll tests passed.');
}