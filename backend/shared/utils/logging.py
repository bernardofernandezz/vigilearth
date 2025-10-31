import json
import sys
from datetime import datetime, timezone


def log(level: str, msg: str, **kwargs):
    entry = {
        'ts': datetime.now(timezone.utc).isoformat(),
        'level': level,
        'message': msg,
        **kwargs
    }
    sys.stdout.write(json.dumps(entry) + '\n')
    sys.stdout.flush()
