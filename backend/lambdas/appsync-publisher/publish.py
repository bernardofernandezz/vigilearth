import os
import json
import urllib.request

APPSYNC_URL = os.getenv('APPSYNC_URL')
API_KEY = os.getenv('APPSYNC_API_KEY')

MUTATION = """
mutation Publish($event: DisasterEventInput!) {
  publishEvent(event: $event) { event_id type timestamp lat lon geohash severity relevance_score region_code summary }
}
"""


def _post(query: str, variables: dict):
    body = json.dumps({'query': query, 'variables': variables}).encode('utf-8')
    req = urllib.request.Request(APPSYNC_URL, data=body, headers={
        'Content-Type': 'application/json',
        'x-api-key': API_KEY or ''
    })
    with urllib.request.urlopen(req, timeout=5) as r:
        return json.loads(r.read().decode('utf-8'))


def handler(event, context):
    published = 0
    for rec in event.get('Records', []):
        if rec.get('eventName') not in ('INSERT', 'MODIFY'):
            continue
        n = rec.get('dynamodb', {}).get('NewImage', {})
        # Convert DynamoDB JSON to native types
        def g(field):
            v = n.get(field)
            if v is None:
                return None
            if 'S' in v: return v['S']
            if 'N' in v: return float(v['N'])
            return None
        evt = {
            'event_id': g('event_id'),
            'type': g('type'),
            'source': g('source'),
            'timestamp': g('timestamp'),
            'lat': g('lat'),
            'lon': g('lon'),
            'geohash': g('geohash'),
            'severity': g('severity'),
            'relevance_score': g('relevance_score'),
            'region_code': g('region_code'),
            'summary': g('summary'),
            'media_urls': None
        }
        try:
            _post(MUTATION, {'event': evt})
            published += 1
        except Exception:
            # swallow to avoid stream blocking; rely on retries
            pass
    return { 'published': published }
