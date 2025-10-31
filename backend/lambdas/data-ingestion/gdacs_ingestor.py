import json
import os
import boto3
from datetime import datetime, timezone
from common import http_get

STREAM = os.getenv('KINESIS_STREAM', 'disaster-raw-stream')
# GDACS JSON summary
GDACS_URL = 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/JSON'


def handler(event, context):
    kinesis = boto3.client('kinesis', region_name=os.getenv('AWS_REGION') or os.getenv('AWS_DEFAULT_REGION'))
    data = http_get(GDACS_URL)
    events = data.get('features') or data.get('events') or []
    records = []
    fetched_at = datetime.now(timezone.utc).isoformat()
    for e in events:
        records.append({
            'Data': (json.dumps({
                'source': 'gdacs',
                'fetched_at': fetched_at,
                'payload': e
            }) + '\n').encode('utf-8'),
            'PartitionKey': 'gdacs'
        })
    if records:
        for i in range(0, len(records), 500):
            kinesis.put_records(StreamName=STREAM, Records=records[i:i+500])
    return {'count': len(records)}
