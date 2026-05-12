#!/usr/bin/env python3
"""
Push OBD-II trouble codes into the Garage API.

Modes:
  --scan       Try a USB ELM327 adapter (requires `obd` + `pyserial`).
  --stdin      Read codes from stdin, one per line (e.g. P0420 or P0420 catalyst ...).

Examples:
  python obd_sync.py --base-url http://localhost:8080/api --car-id 1 --stdin <<EOF
  P0420
  P0171 lean bank 1
  EOF

  python obd_sync.py --base-url http://localhost:8080/api --car-id 1 --scan --dry-run
"""

from __future__ import annotations

import argparse
import re
import sys
from typing import Iterable

import requests


def parse_code_line(line: str) -> tuple[str, str | None]:
    line = line.strip()
    if not line:
        return "", None
    m = re.match(r"^([PCBU][\dA-F]{4})\b\s*(.*)$", line, re.I)
    if not m:
        raise ValueError(f"Unrecognized code line: {line!r}")
    code = m.group(1).upper()
    rest = m.group(2).strip()
    return code, rest or None


def post_code(base: str, car_id: int, code: str, description: str | None, dry: bool) -> None:
    url = f"{base.rstrip('/')}/cars/{car_id}/obd-codes"
    payload = {"code": code, "description": description, "cleared": False}
    if dry:
        print(f"[dry-run] POST {url} {payload}")
        return
    r = requests.post(url, json=payload, timeout=15)
    if r.status_code >= 400:
        raise RuntimeError(f"{r.status_code} {r.text}")
    print(f"logged {code}")


def read_dtc_from_adapter() -> list[tuple[str, str | None]]:
    import obd  # type: ignore

    conn = obd.OBD()
    if not conn.is_connected():
        raise RuntimeError("No OBD adapter found or failed to connect.")
    resp = conn.query(obd.commands.GET_DTC)
    if not resp.value:
        return []
    out: list[tuple[str, str | None]] = []
    for row in resp.value:
        if isinstance(row, tuple) and len(row) >= 1:
            code = str(row[0]).upper()
            desc = str(row[1]) if len(row) > 1 and row[1] else None
            out.append((code, desc))
        else:
            out.append((str(row).upper(), None))
    return out


def iter_stdin_codes() -> Iterable[tuple[str, str | None]]:
    for line in sys.stdin:
        if not line.strip():
            continue
        yield parse_code_line(line)


def main() -> int:
    p = argparse.ArgumentParser(description="Send OBD codes to Garage REST API.")
    p.add_argument("--base-url", default="http://localhost:8080/api", help="API root including /api")
    p.add_argument("--car-id", type=int, required=True)
    p.add_argument("--dry-run", action="store_true")
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--scan", action="store_true", help="Read DTCs from ELM327 via python-OBD")
    g.add_argument("--stdin", action="store_true", help="Read codes from stdin")
    args = p.parse_args()

    try:
        if args.stdin:
            pairs = list(iter_stdin_codes())
        else:
            pairs = read_dtc_from_adapter()
    except Exception as exc:  # noqa: BLE001 - CLI tool
        print(f"error: {exc}", file=sys.stderr)
        return 1

    if not pairs:
        print("No codes to send.")
        return 0

    for code, desc in pairs:
        if not code:
            continue
        try:
            post_code(args.base_url, args.car_id, code, desc, args.dry_run)
        except Exception as exc:  # noqa: BLE001
            print(f"failed {code}: {exc}", file=sys.stderr)
            return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
