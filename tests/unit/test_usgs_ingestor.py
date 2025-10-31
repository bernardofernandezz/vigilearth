import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'backend' / 'lambdas' / 'data-ingestion'))

import usgs_ingestor as ui  # type: ignore

class DummyKinesis:
    def __init__(self):
        self.calls = 0
    def put_records(self, StreamName=None, Records=None):
        self.calls += 1


def test_handler_puts_records(monkeypatch):
    sample = { 'features': [ {'properties': {'time': 0, 'code': 'x', 'mag': 1.2, 'title': 't'}, 'geometry': {'coordinates': [0,0]}} ] }
    monkeypatch.setattr(ui, 'http_get', lambda url: sample)
    dummy = DummyKinesis()
    import boto3  # type: ignore
    monkeypatch.setattr(boto3, 'client', lambda service_name, region_name=None: dummy)
    monkeypatch.setenv('AWS_REGION', 'us-east-1')
    res = ui.handler({}, None)
    assert res['count'] == 1
    assert dummy.calls >= 1
