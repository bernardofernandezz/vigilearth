import argparse
import random
import time
import uuid
from datetime import datetime, timezone
import boto3
import geohash2

parser = argparse.ArgumentParser()
parser.add_argument('--table', default='DisasterEvents')
parser.add_argument('--count', type=int, default=25)
args = parser.parse_args()

ddb = boto3.resource('dynamodb').Table(args.table)

TYPES = ['earthquake', 'flood', 'wildfire', 'hurricane', 'volcano']

for _ in range(args.count):
    lat = random.uniform(-60, 60)
    lon = random.uniform(-180, 180)
    gh = geohash2.encode(lat, lon)
    now = datetime.now(timezone.utc).isoformat()

    item = {
        'event_id': str(uuid.uuid7()) if hasattr(uuid, 'uuid7') else str(uuid.uuid4()),
        'type': random.choice(TYPES),
        'source': 'seed',
        'timestamp': now,
        'lat': lat,
        'lon': lon,
        'geohash': gh,
        'geohash_prefix': gh[:4],
        'severity': round(random.uniform(1, 9), 1),
        'relevance_score': round(random.uniform(0.5, 1.0), 2),
        'processed': True,
        'summary': 'Seed demo event',
        'content_hash': str(uuid.uuid4()),
    }
    ddb.put_item(Item=item)
    time.sleep(0.02)

print(f"Inserted {args.count} items into {args.table}")
