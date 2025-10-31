import 'source-map-support/register';
import { App } from 'aws-cdk-lib';
import { DataStack } from './stacks/data-stack';
import { ComputeStack } from './stacks/compute-stack';
import { ApiStack } from './stacks/api-stack';
import { MlStack } from './stacks/ml-stack';
import { NotificationsStack } from './stacks/notifications-stack';
import { ObservabilityStack } from './stacks/observability-stack';

const app = new App();

const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION || 'us-east-1'
};

const data = new DataStack(app, 'DataStack', { env });
const compute = new ComputeStack(app, 'ComputeStack', { env, kinesisStream: data.kinesisStream, rawBucket: data.rawBucket, eventsTable: data.eventsTable });
const api = new ApiStack(app, 'ApiStack', { env, eventsTable: data.eventsTable });
const ml = new MlStack(app, 'MlStack', { env });
const notifications = new NotificationsStack(app, 'NotificationsStack', { env, eventsTable: data.eventsTable });
new ObservabilityStack(app, 'ObservabilityStack', { env, monitoredFunctions: [compute.processorFunction], eventsTable: data.eventsTable });

app.synth();
