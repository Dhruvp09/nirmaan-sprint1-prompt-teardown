# utc_now.py: Python 3.12+, standard library only
from datetime import datetime, timezone


def now_utc_iso() -> str:
    """Return the current UTC time as a timezone-aware ISO 8601 string.

    Example: '2026-12-04T09:15:42.123456+00:00'
    """
    return datetime.now(timezone.utc).isoformat()


if __name__ == "__main__":
    from datetime import timedelta

    for run in range(1, 4):
        ts = now_utc_iso()
        parsed = datetime.fromisoformat(ts)

        assert ts.endswith("+00:00"), f"Run {run}: missing +00:00 suffix: {ts}"
        assert parsed.tzinfo is not None, f"Run {run}: timestamp is naive: {ts}"
        assert parsed.utcoffset() == timedelta(0), f"Run {run}: offset is not zero: {ts}"

        print(f"Run {run}: {ts}  OK")

    print("\nAll 3 runs passed.")