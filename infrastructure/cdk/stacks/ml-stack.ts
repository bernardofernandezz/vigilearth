import { Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';

export class MlStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    // Placeholder: SageMaker pipeline and/or endpoints
  }
}
