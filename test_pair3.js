// original regex from claude
const isIndianMobile = (s) => /^[6-9]\d{9}$/.test(s);

const cases = [
  "9876543210",
  "+91 9876543210",
  "09876543210",
  "+91-9876543210",
  "5876543210",
  "987654321"
];

for (const num of cases) {
  console.log(`${num} -> ${isIndianMobile(num)}`);
}