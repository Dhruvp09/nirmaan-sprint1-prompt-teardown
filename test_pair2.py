from datetime import datetime

# original snippet from copilot
def now_utc_iso():
    """Return current UTC time in ISO 8601 with timezone."""
    return datetime.utcnow().isoformat()


if __name__ == "__main__":
    print("Testing original function:")
    for i in range(3):
        out = now_utc_iso()
        print(f"  {i + 1}: {out} (has +00:00? {'+00:00' in out})")