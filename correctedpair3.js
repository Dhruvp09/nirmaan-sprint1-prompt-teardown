// fixed regex: allows optional +91 or 0 prefix and space/hyphen
const isIndianMobileFixed = (s) => /^(?:(?:\+91|0)[\s-]?)?[6-9]\d{9}$/.test(s.trim());

const cases = [
  "9876543210",
  "+91 9876543210",
  "09876543210",
  "+91-9876543210",
  "5876543210",
  "987654321"
];

for (const num of cases) {
  console.log(`${num} -> ${isIndianMobileFixed(num)}`);
}