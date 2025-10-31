import json
import types
from datetime import datetime, timezone

import sys
from pathlib import Path

# Add module path for imports
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'backend' / 'lambdas' / 'preprocessing'))

import event_processor as ep  # type: ignore

class DummyTable:
    def put_item(self, Item=None, ConditionExpression=None):
        return { 'ok': True }


def test_compute_hash_stable():
    h1 = ep.compute_hash('hello', '2020-01-01T00:00:00Z', 1.0, 2.0)
    h2 = ep.compute_hash('hello', '2020-01-01T00:00:00Z', 1.0, 2.0)
    assert h1 == h2 and len(h1) == 64


def test_handler_handles_empty_records(monkeypatch):
    monkeypatch.setenv('AWS_REGION', 'us-east-1')
    monkeypatch.setattr(ep, '_table', lambda: DummyTable())
    res = ep.handler({'Records': []}, None)
    assert res['wrote'] == 0
