// otp.js: Node.js 20+, zero dependencies
'use strict';

const { randomInt } = require('node:crypto');

/**
 * Returns a cryptographically secure 6-digit numeric OTP ("100000"-"999999").
 * @returns {string}
 */
function generateOtp() {
  // randomInt's upper bound is exclusive, so 1_000_000 yields 100000..999999.
  return String(randomInt(100000, 1000000));
}

module.exports = { generateOtp };

// ---------- Tests (run with: node otp.js) ----------
if (require.main === module) {
  const assert = require('node:assert/strict');

  for (let run = 1; run <= 5; run++) {
    const otp = generateOtp();

    assert.equal(typeof otp, 'string', `Run ${run}: not a string`);
    assert.match(otp, /^\d{6}$/, `Run ${run}: not exactly 6 digits: ${otp}`);
    assert.ok(Number(otp) >= 100000 && Number(otp) <= 999999, `Run ${run}: out of range: ${otp}`);

    console.log(`Run ${run}: ${otp}  OK`);
  }

  console.log('\nAll 5 runs passed.');
}