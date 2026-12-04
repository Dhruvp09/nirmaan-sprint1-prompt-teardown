// original snippet using Math.random()
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

console.log("Original OTP outputs:");
for (let i = 1; i <= 3; i++) {
  console.log(`  Run ${i}: ${generateOtp()}`);
}