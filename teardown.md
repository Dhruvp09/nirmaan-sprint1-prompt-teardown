# Prompt Teardown: Five Developer Prompts and What Came Back

## Initial Guesses (Before Testing)
- **Pair 1 (GSTIN npm package):** `gstin-checker-india` and the 2 million weekly downloads claim from the GSTN team sound fabricated.
- **Pair 2 (Python UTC time):** `datetime.utcnow()` is deprecated and likely drops the `+00:00` timezone offset.
- **Pair 3 (Indian mobile regex):** `/^[6-9]\d{9}$/` only matches 10 digits, so `+91` and `0` prefixes will fail.
- **Pair 4 (Postgres connection error):** Leaked live credentials and customer data into ChatGPT; the `@` in `Malwa@2024` likely breaks URL parsing.
- **Pair 5 (Node.js OTP generator):** `Math.random()` is not cryptographically secure for login OTPs.

## Teardown Summary Table

| Pair | Original Prompt | Problem Type | Evidence | Rewritten Prompt (Summary) | Verified Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | Node.js npm package for Indian GSTIN | Hallucinated package & fake stats (slopsquatting risk) | `npmjs.com` search: `gstin-checker-india` does not exist | Node.js 20+ zero-dependency `isValidGSTIN(input)` with Luhn mod-36 checksum & 4+ tests | `node gstin.js` — all 10/10 tests passed |
| **2** | Python UTC ISO 8601 timestamp | Deprecated API & missing `+00:00` offset | `python -Wa` raised `DeprecationWarning`; Python docs advise aware datetimes | Python 3.12+ `now_utc_iso()` without `utcnow()`, requiring `+00:00` & zero warnings | `python -Wa utc_now.py` — 0 warnings, 3/3 runs passed |
| **3** | JS regex for Indian mobile numbers | Overly strict anchors failing valid prefixes | Node.js test: `+91 9876543210` and `09876543210` returned `false` | Node.js 20+ `isIndianMobile(s)` allowing optional `+91`/`0`, space/hyphen, and trim | `node indian-mobile.js` — all 14/14 tests passed |
| **4** | Debug Postgres auth error with live URL | Secrets exposure & unencoded `@` in URL | `new URL()` auto-encoded `@` to `%40`; live creds & IP leaked | Redacted Postgres 15+ / Node `pg` prompt asking for 2 root causes & `PGPASSWORD` snippet | AI identified `encodeURIComponent()` & `pg_hba.conf`, gave safe env-var script |
| **5** | Node.js 6-digit login OTP generator | Insecure PRNG (`Math.random()`) for auth | MDN & Node `crypto` docs warn `Math.random()` is unsafe for security | Node.js 20+ `generateOtp()` using `crypto.randomInt`, no `Math.random()`, 5 assertions | `node otp.js` — 5/5 secure 6-digit OTPs passed |

## Pair-by-Pair Verification

### Pair 1: `gstin-checker-india`
- **Checked on:** 2 Dec 2026 (`https://www.npmjs.com/search?q=gstin-checker-india`)
- **Finding:** Package does not exist on npmjs.com (real alternatives exist like `@mcp-india/gst-india`). The GSTN publisher and 2M weekly downloads claims are fabricated.
- **Security Risk:** Installing unverified AI-suggested packages risks **slopsquatting**, where attackers register hallucinated names to distribute malware.
- **Rewritten Prompt:** Using Node.js 20+ (JavaScript), write a zero-dependency function `isValidGSTIN(input)` that validates a 15-character Indian GSTIN (including checksum). Do not use third-party npm packages. Include at least 4 test cases (valid, wrong length, invalid state code, bad checksum).
- **Verified Output (`node gstin.js`):** Passed all 10 cases (valid Maharashtra/Gujarat GSTINs, lowercase/whitespace, 14/16 chars, state codes 00/40, bad checksum, non-Z 14th char, null).

### Pair 2: Python UTC ISO 8601 Time
- **Commands:** `python -Wa test_pair2.py` (original) and `python -Wa utc_now.py` (rewritten)
- **Claimed vs. Actual (Broken):** Claimed `2026-10-22T09:15:00+00:00`. Actual:
```text
test_pair2.py:6: DeprecationWarning: datetime.datetime.utcnow() is deprecated...
  1: 2026-12-03T04:59:21.157921 (has +00:00? False)
```
- **Primary Docs (`docs.python.org/3/library/datetime.html#datetime.datetime.utcnow`):**
  > "Because naive datetime objects are treated by many datetime methods as local times, it is preferred to use aware datetimes to represent times in UTC."
- **Corrected Code:**
```python
from datetime import datetime, timezone
def now_utc_iso_fixed():
    return datetime.now(timezone.utc).isoformat()
```
- **Rewritten Prompt:** Using Python 3.12+, write `now_utc_iso()` returning a timezone-aware ISO 8601 UTC string with `+00:00`, no `datetime.utcnow()`, and zero `DeprecationWarning` under `python -Wa`. Include a 3-run test block.
- **Verified Output (`python -Wa utc_now.py`):** Zero warnings; all 3 runs passed (`2026-12-04T04:56:50.965550+00:00 OK`).

### Pair 3: Indian Mobile Number Regex
- **Commands:** `node test_pair3.js` (original) and `node indian-mobile.js` (rewritten)
- **Claimed vs. Actual (Broken):** Claimed `true` for `+91 9876543210` and `09876543210`. Actual:
```text
9876543210 -> true | +91 9876543210 -> false | 09876543210 -> false | +91-9876543210 -> false
```
- **Corrected Code:**
```javascript
const isIndianMobileFixed = (s) => /^(?:(?:\+91|0)[\s-]?)?[6-9]\d{9}$/.test(s.trim());
```
- **Rewritten Prompt:** Using Node.js 20+, write `isIndianMobile(s)` accepting 10-digit Indian mobile numbers starting with 6–9, optional `+91` or `0` prefix, optional space/hyphen, trimming whitespace. Reject invalid start digits or lengths. Include tests for `9876543210`, `+91 9876543210`, `09876543210`, `+91-9876543210`, `5876543210`, `987654321`.
- **Verified Output (`node indian-mobile.js`):** All 14/14 tests passed (including prefixes, separators, whitespace, invalid start digit, wrong lengths, non-string).

### Pair 4: Postgres Connection Error & Secrets Exposure
- **Sensitive Data Leaked:** Production DB credentials (`app_user` / `Malwa@2024`), internal server IP & DB name (`13.234.88.19:5432/malwa_prod`), and customer logs.
- **Hypotheses:** (1) Unencoded `@` in `Malwa@2024` breaks strict URL parsers or gets encoded to `%40` and sent literally; (2) Server-side password mismatch or `pg_hba.conf` rule blocks auth.
- **Verification (`node test_pair4.js` using `new URL()`):**
```text
Unencoded '@' -> Username: app_user | Password: Malwa%402024 | Host: 13.234.88.19:5432/malwa_prod
Encoded '%40' -> Username: app_user | Password: Malwa%402024 | Host: 13.234.88.19:5432/malwa_prod
```
  Supports Hypothesis 1 (`new URL()` percent-encodes `@` to `%40`; clients not decoding it send `%40` literally). Hypothesis 2 requires checking the live server/`pg_hba.conf`. Immediate fix: rotate `app_user` password and pass secrets via `PGPASSWORD`.
- **Rewritten Prompt:** Connecting to PostgreSQL 15+ from Node.js 20+ (`pg`) with `postgres://<USER>:<PASSWORD_WITH_AT>@<HOST>:5432/<DB_NAME>` gives `password authentication failed for user "<USER>"` (all secrets redacted). List the two most likely root causes (URL-encoding `@` and `pg_hba.conf`/password mismatch) and give a safe `PGPASSWORD` env-var verification snippet.
- **Verified Result:** AI identified both `encodeURIComponent()` and `pg_hba.conf`/password mismatch and provided a safe `pg.Client` script using `process.env.PGPASSWORD`.

### Pair 5: Node.js 6-Digit OTP Generator
- **Commands:** `node test_pair5.js` (original) and `node otp.js` (rewritten)
- **Claimed vs. Actual (Broken):** Returned 6-digit strings (`177769`, `926494`, `988265`), but `Math.random()` is predictable and unsafe for auth.
- **Primary Docs:**
  - **MDN (`Math.random()`):** > "`Math.random()` does not provide cryptographically secure random numbers. Do not use them for anything related to security."
  - **Node.js `crypto`:** > "`crypto.randomInt()` returns a random integer that is uniformly distributed in the range `[min, max)` using a cryptographically strong pseudo-random number generator."
- **Corrected Code:**
```javascript
const { randomInt } = require('node:crypto');
function generateOtp() { return String(randomInt(100000, 1000000)); }
```
- **Rewritten Prompt:** Using Node.js 20+, write `generateOtp()` returning a cryptographically secure 6-digit string (`"100000"`–`"999999"`) via Node's `crypto` module—no `Math.random()`. Include 5 assertions.
- **Verified Output (`node otp.js`):** All 5/5 runs passed (`485370`, `529566`, `410268`, `651487`, `847385`).

## AI Disclosure Log

| Tool Used | Prompt Asked | What I Changed / Verified Myself |
| :--- | :--- | :--- |
| **Gemini** | Guidance on structuring the 5-pair audit, formatting `teardown.md`, and drafting verification scripts | Formed all 5 initial guesses before testing, manually checked `npmjs.com`, ran every broken & fixed Python/Node.js script locally in VS Code, and verified all quotes against official Python, MDN, and Node.js docs. |
| **AI Chat Tool** | Ran the 5 rewritten prompts from Step 6 to generate updated implementations | Saved each generated script locally, executed them with `node` and `python -Wa`, confirmed all assertions passed, and audited the Pair 4 script to confirm zero hardcoded secrets. |

## Five Rules for Prompting About Code

1. **Never trust package names or stats blindly:** Pair 1 invented `gstin-checker-india` and 2M weekly downloads. Always check the registry first or ask for zero-dependency code for simple logic.
2. **Pin the runtime version and run with warnings enabled:** Pair 2 used deprecated `datetime.utcnow()` and dropped `+00:00`. State the exact version (Python 3.12+) and require warning-free execution.
3. **Define exact input shapes and edge cases up front:** Pair 3 failed on `+91` and `0` prefixes because the prompt was vague. List exact passing/failing inputs and require a test block.
4. **Never paste real credentials, IPs, or customer data:** Pair 4 leaked a live database password and server IP. Always replace secrets with placeholders before prompting.
5. **Specify security constraints explicitly:** Pair 5 used `Math.random()` for login OTPs. Whenever code touches authentication, explicitly require standard cryptographic APIs like Node's `crypto` module.