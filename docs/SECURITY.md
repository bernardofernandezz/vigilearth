# Security Guidance

- Secrets: Store API keys in AWS Secrets Manager; do not commit .env with secrets.
- S3: Buckets block public access and require TLS; enable default encryption.
- IAM: Use least-privilege per-Lambda roles. Avoid wildcard actions in production.
- Data retention: Use TTL on DynamoDB for low-value events and S3 lifecycle policies.
- Logging: Use structured logs; avoid PII in logs. Mask tokens.
- Dependencies: Pin versions; use Dependabot or Renovate.
- Alerts: Set CloudWatch alarms for Lambda errors, DLQ depth, DynamoDB throttles.
