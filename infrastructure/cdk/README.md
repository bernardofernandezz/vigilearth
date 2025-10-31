# Infrastructure (CDK)

## Prerequisites
- Node.js 18+
- AWS CLI v2 configured
- AWS CDK v2 (`npm i -g aws-cdk`)

## Install & Deploy
```bash
npm ci
npx cdk bootstrap aws://<account>/<region>
npx cdk synth
npx cdk deploy --all --require-approval never
```

## Stacks
- DataStack: Kinesis, S3 (raw), DynamoDB (DisasterEvents + GSIs)
- ComputeStack: Processor Lambda subscribed to Kinesis
- ApiStack: Placeholder for AppSync GraphQL API
- MlStack: Placeholder for SageMaker resources
- NotificationsStack: Placeholder for SNS, stream triggers
- ObservabilityStack: Placeholder for dashboards/alarms

## Configuration
Set env vars or pass context:
- `CDK_DEFAULT_ACCOUNT` and `CDK_DEFAULT_REGION`

Security defaults: S3 blocks public access, encryption enabled, least-privilege to be refined per-Lambda.
