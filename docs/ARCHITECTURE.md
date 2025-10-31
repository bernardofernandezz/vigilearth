# Architecture

## Data Flow
Event sources → EventBridge schedules → Lambda ingestors → Kinesis `disaster-raw-stream` → Processor Lambda → DynamoDB `DisasterEvents` + S3 raw archive.

DynamoDB Streams fan out to:
- Lambda → AppSync publish (subscriptions) for live UI
- Lambda → SNS alerts for high severity

## Components
- Ingestion: Python Lambdas (requests + tenacity)
- Processing: Python Lambda (Pydantic, geohash)
- ML: SageMaker training; Lambda ONNX inference (or SageMaker endpoint)
- API: AppSync GraphQL with DynamoDB data source
- UI: Next.js + Mapbox/Leaflet
- IaC: AWS CDK v2
- Observability: CloudWatch Logs/Dashboards, X-Ray
