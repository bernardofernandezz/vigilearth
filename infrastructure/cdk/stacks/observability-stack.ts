import { Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Function } from 'aws-cdk-lib/aws-lambda';
import { Table } from 'aws-cdk-lib/aws-dynamodb';

interface ObservabilityStackProps extends StackProps {
  monitoredFunctions?: Function[];
  eventsTable: Table;
}

export class ObservabilityStack extends Stack {
  constructor(scope: Construct, id: string, props: ObservabilityStackProps) {
    super(scope, id, props);

    // Placeholder: CloudWatch dashboards and alarms for props.monitoredFunctions and props.eventsTable
  }
}
