import json
import os
import boto3
from datetime import datetime, timezone
from common import http_get

STREAM = os.getenv('KINESIS_STREAM', 'disaster-raw-stream')
# NOAA/NWS CAP feed (example: active alerts in Atom JSON via api.weather.gov)
NOAA_URL = 'https://api.weather.gov/alerts/active?status=actual'


def handler(event, context):
    kinesis = boto3.client('kinesis', region_name=os.getenv('AWS_REGION') or os.getenv('AWS_DEFAULT_REGION'))
    data = http_get(NOAA_URL, headers={'Accept': 'application/geo+json'})
    features = data.get('features', [])
    records = []
    fetched_at = datetime.now(timezone.utc).isoformat()
    for f in features:
        records.append({
            'Data': (json.dumps({
                'source': 'noaa',
                'fetched_at': fetched_at,
                'payload': f
            }) + '\n').encode('utf-8'),
            'PartitionKey': 'noaa'
        })
    if records:
        for i in range(0, len(records), 500):
            kinesis.put_records(StreamName=STREAM, Records=records[i:i+500])
    return {'count': len(records)}
