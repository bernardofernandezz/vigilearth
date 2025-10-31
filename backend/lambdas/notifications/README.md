# Notifications Lambda

Publishes SNS alerts for high-severity events detected in DynamoDB Streams.

## Configure
- `SNS_TOPIC_ARN`: SNS topic to publish alerts
- `ALERT_MIN_SEVERITY`: threshold (e.g., 6.0)

## Event Source
Subscribe to `DisasterEvents` DynamoDB Stream (INSERT/MODIFY) via CDK.
