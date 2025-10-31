import base64
import json
import os
import hashlib
from datetime import datetime, timezone
import boto3
import geohash2
from schema import CanonicalEvent

TABLE = os.getenv('DDB_TABLE', 'DisasterEvents')
_ddb_table = None


def _table():
    global _ddb_table
    if _ddb_table is None:
        ddb = boto3.resource('dynamodb', region_name=os.getenv('AWS_REGION') or os.getenv('AWS_DEFAULT_REGION'))
        _ddb_table = ddb.Table(TABLE)
    return _ddb_table


def to_iso(ts_ms: int) -> str:
    return datetime.fromtimestamp(ts_ms / 1000, tz=timezone.utc).isoformat()


def compute_hash(text: str, ts: str, lat: float, lon: float) -> str:
    h = hashlib.sha256()
    h.update(text.encode('utf-8'))
    h.update(ts.encode('utf-8'))
    h.update(str(lat).encode('utf-8'))
    h.update(str(lon).encode('utf-8'))
    return h.hexdigest()


def handler(event, context):
    wrote = 0
    table = _table()
    for record in event.get('Records', []):
        data = record.get('kinesis', {}).get('data')
        if not data:
            continue
        payload = json.loads(base64.b64decode(data))
        source = payload.get('source')
        fetched = payload.get('fetched_at')
        body = payload.get('payload', {})
        # Minimal USGS support
        if source == 'usgs' and 'properties' in body and 'geometry' in body:
            props = body['properties']
            coords = body['geometry'].get('coordinates', [None, None])
            lon = float(coords[0])
            lat = float(coords[1])
            ts_ms = int(props.get('time'))
            iso = to_iso(ts_ms)
            gh = geohash2.encode(lat, lon)
            ev = CanonicalEvent(
                event_id=props.get('code') or props.get('ids', '').strip(',') or props.get('url'),
                type='earthquake',
                source='usgs',
                timestamp=iso,
                lat=lat,
                lon=lon,
                geohash=gh,
                geohash_prefix=gh[:4],
                severity=float(props.get('mag') or 0.0),
                relevance_score=None,
                processed=True,
                summary=props.get('title'),
                raw_s3_key=None,
                media_s3_keys=None,
                region_code=None,
                content_hash=compute_hash(props.get('title') or '', iso, lat, lon),
                expires_at=None,
            )
            item = ev.model_dump()
            try:
                table.put_item(
                    Item=item,
                    ConditionExpression='attribute_not_exists(content_hash)'
                )
                wrote += 1
            except table.meta.client.exceptions.ConditionalCheckFailedException:  # type: ignore
                # duplicate
                pass
    return { 'wrote': wrote }
