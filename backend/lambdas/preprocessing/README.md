# Processor Lambda

Consumes Kinesis records, normalizes USGS events, computes geohash and content hash, and upserts into DynamoDB.

## Configure
- `DDB_TABLE`: target table name (e.g., DisasterEvents)
- `RAW_BUCKET`: optional S3 archive bucket (not required in stub)

## Run test
```bash
pip install -r requirements.txt
export DDB_TABLE=DisasterEvents
python -c "from event_processor import handler; print(handler({'Records': []}, None))"
```
