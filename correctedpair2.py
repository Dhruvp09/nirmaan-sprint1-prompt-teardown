from datetime import datetime, timezone

# fixed version using timezone-aware datetime
def now_utc_iso_fixed():
    return datetime.now(timezone.utc).isoformat()


if __name__ == "__main__":
    print("Testing fixed function:")
    for i in range(3):
        out = now_utc_iso_fixed()
        print(f"  {i + 1}: {out} (has +00:00? {'+00:00' in out})")