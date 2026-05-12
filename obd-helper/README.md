# OBD helper

Small CLI that posts diagnostic trouble codes to the Spring API.

```bash
cd obd-helper
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
```

### Manual import (no USB adapter)

```bash
python obd_sync.py --car-id 1 --stdin <<EOF
P0300
P0420 rear catalyst efficiency below threshold
EOF
```

### Live scan (ELM327)

Adapter plugged in, engine optionally on:

```bash
python obd_sync.py --car-id 1 --scan
```

Use `--dry-run` to print payloads without calling the API. Override `--base-url` if the backend is not on localhost:8080.
