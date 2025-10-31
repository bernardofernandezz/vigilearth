import { Duration, Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Table } from 'aws-cdk-lib/aws-dynamodb';
import { Topic } from 'aws-cdk-lib/aws-sns';
import { Code, Function, Runtime, Architecture, StartingPosition } from 'aws-cdk-lib/aws-lambda';
import { DynamoEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';

interface NotificationsStackProps extends StackProps {
  eventsTable: Table;
}

export class NotificationsStack extends Stack {
  public readonly alertsTopic: Topic;
  public readonly notifier: Function;

  constructor(scope: Construct, id: string, props: NotificationsStackProps) {
    super(scope, id, props);

    this.alertsTopic = new Topic(this, 'AlertsTopic', {
      topicName: 'disaster-alerts'
    });

    this.notifier = new Function(this, 'NotificationsHandler', {
      functionName: 'dap-notifications',
      runtime: Runtime.PYTHON_3_11,
      architecture: Architecture.ARM_64,
      handler: 'sns_trigger.handler',
      code: Code.fromAsset('../../backend/lambdas/notifications'),
      timeout: Duration.seconds(20),
      environment: {
        SNS_TOPIC_ARN: this.alertsTopic.topicArn,
        ALERT_MIN_SEVERITY: '6.0'
      }
    });

    this.alertsTopic.grantPublish(this.notifier);

    if (props.eventsTable.tableStreamArn) {
      this.notifier.addEventSource(new DynamoEventSource(props.eventsTable, {
        startingPosition: StartingPosition.LATEST,
        batchSize: 100,
        bisectBatchOnError: true,
        retryAttempts: 3,
        enabled: true
      }));
    }
  }
}
