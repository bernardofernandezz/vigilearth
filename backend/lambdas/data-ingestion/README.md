# Data Ingestion Lambdas

Poll public feeds (e.g., USGS) on schedules and write line-delimited JSON to Kinesis.

## Configure
- `KINESIS_STREAM` (env var)
- API keys as needed (NASA, Reddit, X/Twitter) via env or Secrets Manager

## Run locally
```bash
pip install -r requirements.txt
export KINESIS_STREAM=disaster-raw-stream
python usgs_ingestor.py
```

Outputs count of records written.
