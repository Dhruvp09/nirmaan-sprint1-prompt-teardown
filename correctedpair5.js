const crypto = require("crypto");

// fixed version using Node's cryptographically secure randomInt
function generateOtpFixed() {
  return crypto.randomInt(100000, 1000000).toString();
}

console.log("Fixed OTP outputs:");
for (let i = 1; i <= 3; i++) {
  console.log(`  Run ${i}: ${generateOtpFixed()}`);
}