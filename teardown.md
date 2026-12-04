## Initial Guesses (Before Testing)

- **Pair 1 (GSTIN npm package):** `gstin-checker-india` and the claim of 2 million weekly downloads from the GSTN team sound made up.
- **Pair 2 (Python UTC time):** `datetime.utcnow()` is deprecated and probably won't include the `+00:00` timezone offset.
- **Pair 3 (Indian mobile regex):** The regex `/^[6-9]\d{9}$/` only matches 10 digits, so `+91` and `0` prefixes will likely fail.
- **Pair 4 (Postgres connection error):** Leaked production secrets and customer data into ChatGPT; the `@` inside `Malwa@2024` is probably breaking the URL parser.
- **Pair 5 (Node.js OTP generator):** `Math.random()` is not cryptographically secure for login OTPs.

## Pair 1 Verification: `gstin-checker-india`

- **Checked on:** 2 December 2026 (`https://www.npmjs.com/search?q=gstin-checker-india`)
- **Exists on npm:** No — no such package exists on npmjs.com (real alternatives exist, such as `@mcp-india/gst-india`).
- **Publisher / Last Published / Weekly Downloads:** N/A — the AI's claims that it is maintained by the GSTN team and has over 2 million weekly downloads are fabricated.
- **Security Risk:** Running `npm install` on an unverified AI-suggested package risks **slopsquatting**, where attackers register commonly hallucinated package names to distribute malware.
- **Comparison with Initial Guess:** Confirmed — the package and its download stats were completely hallucinated.

## Pair 2 Verification: Python UTC ISO 8601 Time

- **Commands Run:** `python -Wa pair2_original.py` and `python -Wa pair2_corrected.py`
- **AI Claimed Output:** `2026-10-22T09:15:00+00:00`
- **Actual Terminal Output (Broken AI Code):**
```text
Testing original function:
test_pair2.py:6: DeprecationWarning: datetime.datetime.utcnow() is deprecated and scheduled for removal in a future version. Use timezone-aware objects to represent datetimes in UTC: datetime.datetime.now(datetime.UTC).
  return datetime.utcnow().isoformat()
  1: 2026-12-03T04:59:21.157921 (has +00:00? False)
  2: 2026-12-03T04:59:21.158578 (has +00:00? False)
  3: 2026-12-03T04:59:21.159029 (has +00:00? False)
```
- **Primary Documentation Evidence:** Python `datetime` docs (`https://docs.python.org/3/library/datetime.html#datetime.datetime.utcnow`):
  > "Because naive datetime objects are treated by many datetime methods as local times, it is preferred to use aware datetimes to represent times in UTC."
- **Corrected Code:**
```python
from datetime import datetime, timezone

def now_utc_iso_fixed():
    return datetime.now(timezone.utc).isoformat()
```
- **Verified Terminal Output (Fixed Code):**
```text
Testing fixed function:
  1: 2026-12-03T04:59:21.159446+00:00 (has +00:00? True)
  2: 2026-12-03T04:59:21.159662+00:00 (has +00:00? True)
  3: 2026-12-03T04:59:21.159965+00:00 (has +00:00? True)
```
- **Comparison with Initial Guess:** Confirmed — `utcnow()` is deprecated in Python 3.12+ and returns a naive timestamp without the `+00:00` offset.

## Pair 3 Verification: Indian Mobile Number Regex

- **Commands Run:** `node pair3_broken.js` and `node pair3_fixed.js`
- **AI Claimed Output:** Returns `true` for `9876543210`, `+91 9876543210`, and `09876543210`.
- **Actual Terminal Output (Broken AI Code):**
```text
9876543210 -> true
+91 9876543210 -> false
09876543210 -> false
+91-9876543210 -> false
5876543210 -> false
987654321 -> false
```
- **Why It Failed:** The pattern `/^[6-9]\d{9}$/` is anchored with `^` and `$` to match strictly 10 digits, so any `+91` or `0` prefix (with or without spaces/hyphens) causes `.test()` to return `false`.
- **Corrected Code:**
```javascript
const isIndianMobileFixed = (s) => /^(?:(?:\+91|0)[\s-]?)?[6-9]\d{9}$/.test(s.trim());
```
- **Verified Terminal Output (Fixed Code):**
```text
9876543210 -> true
+91 9876543210 -> true
09876543210 -> true
+91-9876543210 -> true
5876543210 -> false
987654321 -> false
```
- **Comparison with Initial Guess:** Confirmed — the original regex only matched bare 10-digit numbers and failed on both `+91` and `0` prefixes.

## Pair 4 Verification: Postgres Connection Error & Data Leakage

- **Command Run:** `node pair4_test.js`
- **Sensitive Data Leaked in the Prompt:**
  - **Database credentials (`app_user` / `Malwa@2024`):** Live production username and password should never be pasted into a third-party chat.
  - **Server IP & DB name (`13.234.88.19:5432/malwa_prod`):** Exposes internal infrastructure and exact database targets.
  - **Customer data / logs:** Pasting real user records into an external AI tool is a privacy and security risk.
- **Hypotheses for `password authentication failed for user "app_user"`:**
  - **Hypothesis 1 (URL parsing / encoding):** The unencoded `@` inside `Malwa@2024` either breaks strict URL parsers (splitting the host at the wrong `@`) or gets auto-encoded to `%40` by `new URL()` and sent literally as `Malwa%402024` if the client doesn't decode it.
  - **Hypothesis 2 (Server auth mismatch):** The password set for `app_user` on the Postgres server doesn't match `Malwa@2024`, or `pg_hba.conf` is blocking password auth from that IP.
- **Actual Terminal Output (`new URL()` Parser Test):**
```text
Testing unencoded '@' in password:
  Username: app_user
  Password: Malwa%402024
  Hostname: 13.234.88.19
  Port:     5432
  Database: /malwa_prod

Testing percent-encoded '%40' in password:
  Username: app_user
  Password: Malwa%402024
  Hostname: 13.234.88.19
  Port:     5432
  Database: /malwa_prod
```
- **What the Evidence Supports:** Node's `new URL()` parsed the hostname fine, but returned `Malwa%402024` as the password in both runs. This supports **Hypothesis 1**—any driver that doesn't URL-decode `parsed.password` sends `%40` literally, and stricter parsers like `libpq` can choke on the raw `@`. **Hypothesis 2** (wrong DB password or `pg_hba.conf` rules) still needs to be checked directly on the server.
- **Next Steps / Fix:** Rotate the `app_user` password immediately since it was leaked, pass DB credentials via environment variables (`PGPASSWORD`) instead of raw connection strings, and always redact secrets before prompting.
- **Comparison with Initial Guess:** Partially confirmed — leaking production secrets was the biggest issue, and while `new URL()` didn't break the hostname, it auto-encoded `@` to `%40`, showing how unencoded special characters in URLs cause auth failures.

## Pair 5 Verification: Node.js 6-Digit OTP Generator

- **Commands Run:** `node pair5_original.js` and `node pair5_fixed.js`
- **AI Claimed Output:** Returns a 6-digit string like `'482910'` and claims `Math.random()` is "safe for login OTPs in Node 18+."
- **Actual Terminal Output (Broken AI Code):**
```text
Original OTP outputs:
  Run 1: 177769
  Run 2: 926494
  Run 3: 988265
```
- **Why It Failed:** The output looks fine, but `Math.random()` is not cryptographically secure. Its internal state can be predicted from a few observed outputs, making it unsafe for login OTPs.
- **Primary Documentation Evidence:**
  - **MDN `Math.random()` docs** (`https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random`):
    > "`Math.random()` does not provide cryptographically secure random numbers. Do not use them for anything related to security."
  - **Node.js `crypto` docs** (`https://nodejs.org/api/crypto.html#cryptorandomintmin-max-callback`):
    > "`crypto.randomInt()` returns a random integer that is uniformly distributed in the range `[min, max)` using a cryptographically strong pseudo-random number generator."
- **Corrected Code:**
```javascript
const crypto = require("crypto");

function generateOtpFixed() {
  return crypto.randomInt(100000, 1000000).toString();
}
```
- **Verified Terminal Output (Fixed Code):**
```text
Fixed OTP outputs:
  Run 1: 893046
  Run 2: 386457
  Run 3: 418592
```
- **Comparison with Initial Guess:** Confirmed — `Math.random()` outputs valid-looking 6-digit numbers, which hides the flaw, but both MDN and Node.js docs explicitly warn against using it for security.



## Step 6: Rewritten Prompts & Verification

### Pair 1 — GSTIN Validation
- **Rewritten Prompt:** Using Node.js 20+ (JavaScript), write a zero-dependency function `isValidGSTIN(input)` that takes a string and validates whether it is a properly formatted 15-character Indian GSTIN (including checksum verification). Do not recommend or import any third-party npm packages. Include at least 4 test cases (valid GSTINs, wrong length, invalid state code, bad checksum).
- **Verification:** Ran `node gstin.js` — zero external packages used, Luhn mod-36 checksum implemented, and all 10 test cases passed:
```text
✓ valid GSTIN (Maharashtra)
✓ valid GSTIN (Gujarat)
✓ valid, lowercase with whitespace
✓ wrong length (14 chars)
✓ wrong length (16 chars)
✓ invalid state code (00)
✓ invalid state code (40)
✓ bad checksum
✓ 14th char is not "Z"
✓ non-string input

All tests passed.
```

### Pair 2 — Python UTC ISO 8601 Time
- **Rewritten Prompt:** Using Python 3.12+, write a function `now_utc_iso()` that takes no arguments and returns the current UTC timestamp as an ISO 8601 string. Do not use deprecated `datetime.utcnow()`. The returned string must be timezone-aware and explicitly include the `+00:00` offset, with zero `DeprecationWarning` messages when run with `python -Wa`. Include a test block verifying the `+00:00` suffix across 3 runs.
- **Verification:** Ran `python -Wa utc_now.py` — used `datetime.now(timezone.utc).isoformat()`, zero warnings, and all 3 runs passed with `+00:00`:
```text
Run 1: 2026-12-04T04:56:50.965550+00:00  OK
Run 2: 2026-12-04T04:56:50.965670+00:00  OK
Run 3: 2026-12-04T04:56:50.965793+00:00  OK

All 3 runs passed.
```

### Pair 3 — Indian Mobile Number Regex
- **Rewritten Prompt:** Using JavaScript (Node.js 20+), write a function `isIndianMobile(s)` that takes a string and returns a boolean. It must accept valid 10-digit Indian mobile numbers starting with digits 6–9, with an optional `+91` or `0` prefix and an optional space or hyphen separator (trimming leading/trailing whitespace). Reject invalid starting digits or wrong lengths. Include test cases for `"9876543210"`, `"+91 9876543210"`, `"09876543210"`, `"+91-9876543210"`, `"5876543210"`, and `"987654321"`.
- **Verification:** Ran `node indian-mobile.js` — handled all prefixes, separators, whitespace, and invalid edge cases. All 14 tests passed:
```text
✓ plain 10 digits
✓ +91 with space
✓ 0 prefix
✓ +91 with hyphen
✓ invalid start digit (5)
✓ too short (9 digits)
✓ surrounding whitespace
✓ 0 prefix with hyphen
✓ too long (11 digits, no prefix)
✓ +91 with invalid start digit
✓ double separator
✓ separator inside the number
✓ empty string
✓ non-string input

All tests passed.
```

### Pair 4 — Postgres Connection Error (Redacted)
- **Rewritten Prompt:** I am connecting to PostgreSQL 15+ from Node.js 20+ using the `pg` library with a connection string in the format `postgres://<USER>:<PASSWORD_CONTAINING_AT_SIGN>@<HOST>:5432/<DB_NAME>`, and I am getting `password authentication failed for user "<USER>"`. All credentials and IPs are redacted. List the two most likely root causes (including URL-encoding of special characters like `@` and `pg_hba.conf` / password mismatch), and provide a safe verification snippet that passes credentials via environment variables (`PGPASSWORD`) instead of raw URLs.
- **Verification:** The AI correctly identified both root causes (`encodeURIComponent()` for special characters like `@` and server-side password/`pg_hba.conf` mismatch) and provided a safe `pg.Client` verification script reading from `process.env.PGPASSWORD` with zero exposed secrets.

### Pair 5 — Node.js 6-Digit OTP Generator
- **Rewritten Prompt:** Using Node.js 20+ (JavaScript), write a function `generateOtp()` that takes no arguments and returns a 6-digit numeric string (from `"100000"` to `"999999"`). It must be cryptographically secure for login authentication using Node's built-in `crypto` module—do not use `Math.random()`. Include a test block that runs the function 5 times and asserts each output is a 6-digit string.
- **Verification:** Ran `node otp.js` — used `crypto.randomInt(100000, 1000000)` and all 5 assertions passed:
```text
Run 1: 485370  OK
Run 2: 529566  OK
Run 3: 410268  OK
Run 4: 651487  OK
Run 5: 847385  OK

All 5 runs passed.
```


## Summary Table

| Pair | Task | Failure Type | Evidence / Verification | Fix Applied |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Indian GSTIN npm package | Hallucinated package & fake stats (slopsquatting risk) | Searched `npmjs.com` — `gstin-checker-india` does not exist | Wrote a zero-dependency JS validator with Luhn mod-36 checksum |
| **2** | Python UTC ISO 8601 time | Deprecated API & missing timezone offset | Ran `python -Wa` — raised `DeprecationWarning` and dropped `+00:00` | Switched to `datetime.now(timezone.utc).isoformat()` |
| **3** | Indian mobile regex | Overly strict anchors failing valid prefixes | Ran in Node.js — `+91` and `0` prefixes returned `false` | Updated regex to allow optional `+91` / `0` prefix and space/hyphen |
| **4** | Postgres connection error | Leaked production secrets & unencoded `@` in URL | Tested with `new URL()` — auto-encoded `@` to `%40` in password | Redacted prompt, rotated credentials, used `PGPASSWORD` env vars |
| **5** | Node.js 6-digit OTP | Insecure PRNG (`Math.random()`) for auth | Checked MDN & Node `crypto` docs — `Math.random()` is not cryptographically safe | Replaced with `crypto.randomInt(100000, 1000000)` |

## AI Disclosure Log

- **Tools Used:** Gemini (for structuring the audit workflow, reviewing markdown formatting, and troubleshooting test scripts) and an AI chat tool (to run and test the 5 rewritten prompts in Step 6).
- **What I Did Myself:** Formed all initial guesses before testing, manually verified `gstin-checker-india` on `npmjs.com`, ran every broken and fixed Python/Node.js test script locally in VS Code, checked official Python/MDN/Node.js docs, and verified all rewritten prompt outputs locally.

## Five Rules for Prompting About Code

1. **Never trust package names or stats blindly:** Pair 1 invented `gstin-checker-india` and 2 million weekly downloads out of thin air. Always verify packages on the registry first, or ask for a zero-dependency solution for simple logic.
2. **Pin the language version and run with warnings enabled:** Pair 2 used `datetime.utcnow()`, which is deprecated in Python 3.12+ and drops the `+00:00` offset. State the exact runtime version and require warning-free execution.
3. **Define the exact input shapes and edge cases up front:** Pair 3 failed on `+91` and `0` prefixes because the prompt didn't spell out the formats. List the exact inputs that must pass and fail, and ask for a test block.
4. **Never paste real credentials, IPs, or customer data:** Pair 4 leaked a live database password and server IP just to debug a connection string. Always replace secrets with placeholders before prompting.
5. **Specify security requirements explicitly:** Pair 5 used `Math.random()` for login OTPs even though it looks fine at a glance. When code touches authentication, explicitly require standard cryptographic libraries like Node's `crypto` module.