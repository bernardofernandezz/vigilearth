# Deployment

## Prerequisites
- AWS account, AWS CLI v2 configured
- Node 18+, Python 3.11, Docker (if doing container Lambdas)
- CDK v2 (`npm i -g aws-cdk`)

## Steps
```bash
cd infrastructure/cdk
npm ci
npx cdk bootstrap aws://<account>/<region>
npx cdk deploy --all --require-approval never

cd ../../frontend
npm ci
npm run build
```

## Secrets
Use AWS Secrets Manager for API keys (NASA, Reddit, X/Twitter). Reference them via Lambda environment or Parameter Store.
