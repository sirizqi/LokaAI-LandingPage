"""Export FastAPI's schema directly from source without starting the backend."""

import json
import sys
from pathlib import Path


backend = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(backend))

from app.main import app

schema = app.openapi()
schema.pop("servers", None)
for path in schema["paths"].values():
    path.pop("servers", None)
    for operation in path.values():
        if isinstance(operation, dict):
            operation.pop("servers", None)

output = Path(__file__).resolve().parents[1] / "src/data/openapi.json"
output.write_text(json.dumps(schema, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
