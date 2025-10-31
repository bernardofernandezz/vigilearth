import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'backend' / 'lambdas' / 'appsync-publisher'))

import publish as pub  # type: ignore

class DummyResponse:
    def __enter__(self):
        return self
    def __exit__(self, *args):
        return False
    def read(self):
        return b'{"data":{"ok":true}}'


def test_publisher_handles_insert(monkeypatch):
    # Stub network
    monkeypatch.setattr(pub, 'APPSYNC_URL', 'http://example.com')
    monkeypatch.setattr(pub, 'API_KEY', 'x')
    monkeypatch.setattr(pub.urllib.request, 'urlopen', lambda req, timeout=5: DummyResponse())

    evt = {
      'Records': [
        { 'eventName': 'INSERT', 'dynamodb': { 'NewImage': { 'event_id': {'S': 'id'}, 'type': {'S': 'earthquake'}, 'timestamp': {'S': '2020-01-01T00:00:00Z'}, 'lat': {'N': '0'}, 'lon': {'N': '0'}, 'geohash': {'S': 'u'}, 'severity': {'N': '1.0'} } } }
      ]
    }
    res = pub.handler(evt, None)
    assert res['published'] == 1
