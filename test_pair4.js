// exact connection string from the prompt
const dbUrl = "postgres://app_user:Malwa@2024@13.234.88.19:5432/malwa_prod";

console.log("Testing unencoded '@' in password:");
const parsed = new URL(dbUrl);
console.log("  Username:", parsed.username);
console.log("  Password:", parsed.password);
console.log("  Hostname:", parsed.hostname);
console.log("  Port:    ", parsed.port);
console.log("  Database:", parsed.pathname);

console.log("\nTesting percent-encoded '%40' in password:");
const fixedDbUrl = "postgres://app_user:Malwa%402024@13.234.88.19:5432/malwa_prod";
const fixedParsed = new URL(fixedDbUrl);
console.log("  Username:", fixedParsed.username);
console.log("  Password:", fixedParsed.password);
console.log("  Hostname:", fixedParsed.hostname);
console.log("  Port:    ", fixedParsed.port);
console.log("  Database:", fixedParsed.pathname);