# Backend

## Layout
- `lambdas/data-ingestion`: Poll source APIs → write to Kinesis
- `lambdas/preprocessing`: Consume Kinesis → normalize → DynamoDB
- `lambdas/ml-inference`: Model loading and inference (stub)
- `lambdas/notifications`: DynamoDB stream → SNS alerts
- `shared/utils`: Common helpers (DynamoDB, S3, logging)

## Local usage
Install Python deps per Lambda folder (use venv):
```bash
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r lambdas/data-ingestion/requirements.txt
pip install -r lambdas/preprocessing/requirements.txt
```

Run ingestor locally (requires network; writes to Kinesis in AWS account configured via AWS CLI):
```bash
export KINESIS_STREAM=disaster-raw-stream
python lambdas/data-ingestion/usgs_ingestor.py
```

Invoke processor with a sample Kinesis event (for quick smoke test, uses local JSONs you prepare):
```bash
export DDB_TABLE=DisasterEvents
python -c "import json; from lambdas.preprocessing.event_processor import handler; print(handler({'Records': []}, None))"
```

## Environment
- `KINESIS_STREAM`: Kinesis stream name to write ingest records
- `DDB_TABLE`: DynamoDB table for canonical events
- `RAW_BUCKET`: S3 bucket for raw payload archival (optional in current stub)
- Notifications: `SNS_TOPIC_ARN`, `ALERT_MIN_SEVERITY`
- ML: `MODEL_PATH` for ONNX in inference Lambda

Use AWS Secrets Manager for real API keys in production.
