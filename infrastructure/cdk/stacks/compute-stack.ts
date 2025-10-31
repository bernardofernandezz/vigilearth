import { Stack, StackProps, Duration } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Stream } from 'aws-cdk-lib/aws-kinesis';
import { Bucket } from 'aws-cdk-lib/aws-s3';
import { Table } from 'aws-cdk-lib/aws-dynamodb';
import { Architecture, Code, Function, Runtime } from 'aws-cdk-lib/aws-lambda';
import { StartingPosition } from 'aws-cdk-lib/aws-lambda';
import { KinesisEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import { Rule, Schedule } from 'aws-cdk-lib/aws-events';
import { LambdaFunction } from 'aws-cdk-lib/aws-events-targets';

interface ComputeStackProps extends StackProps {
  kinesisStream: Stream;
  rawBucket: Bucket;
  eventsTable: Table;
}

export class ComputeStack extends Stack {
  public readonly processorFunction: Function;
  public readonly usgsIngestor: Function;
  public readonly noaaIngestor: Function;
  public readonly gdacsIngestor: Function;

  constructor(scope: Construct, id: string, props: ComputeStackProps) {
    super(scope, id, props);

    this.processorFunction = new Function(this, 'Processor', {
      functionName: 'dap-event-processor',
      runtime: Runtime.PYTHON_3_11,
      architecture: Architecture.ARM_64,
      handler: 'event_processor.handler',
      code: Code.fromAsset('../../backend/lambdas/preprocessing'),
      memorySize: 1024,
      timeout: Duration.seconds(30),
      environment: {
        DDB_TABLE: props.eventsTable.tableName,
        RAW_BUCKET: props.rawBucket.bucketName
      }
    });

    // Kinesis → Lambda event source
    this.processorFunction.addEventSource(new KinesisEventSource(props.kinesisStream, {
      startingPosition: StartingPosition.LATEST,
      batchSize: 100,
      bisectBatchOnError: true,
      retryAttempts: 3,
      enabled: true
    }));

    props.rawBucket.grantReadWrite(this.processorFunction);
    props.eventsTable.grantReadWriteData(this.processorFunction);

    // USGS Ingestor Lambda (scheduled)
    this.usgsIngestor = new Function(this, 'USGSIngestor', {
      functionName: 'dap-usgs-ingestor',
      runtime: Runtime.PYTHON_3_11,
      architecture: Architecture.ARM_64,
      handler: 'usgs_ingestor.handler',
      code: Code.fromAsset('../../backend/lambdas/data-ingestion'),
      memorySize: 512,
      timeout: Duration.seconds(20),
      environment: {
        KINESIS_STREAM: props.kinesisStream.streamName
      }
    });
    props.kinesisStream.grantWrite(this.usgsIngestor);
    new Rule(this, 'USGSIngestorSchedule', {
      schedule: Schedule.rate(Duration.minutes(5)),
      targets: [new LambdaFunction(this.usgsIngestor)]
    });

    // NOAA Ingestor Lambda (scheduled)
    this.noaaIngestor = new Function(this, 'NOAAIngestor', {
      functionName: 'dap-noaa-ingestor',
      runtime: Runtime.PYTHON_3_11,
      architecture: Architecture.ARM_64,
      handler: 'noaa_ingestor.handler',
      code: Code.fromAsset('../../backend/lambdas/data-ingestion'),
      memorySize: 512,
      timeout: Duration.seconds(20),
      environment: {
        KINESIS_STREAM: props.kinesisStream.streamName
      }
    });
    props.kinesisStream.grantWrite(this.noaaIngestor);
    new Rule(this, 'NOAAIngestorSchedule', {
      schedule: Schedule.rate(Duration.minutes(10)),
      targets: [new LambdaFunction(this.noaaIngestor)]
    });

    // GDACS Ingestor Lambda (scheduled)
    this.gdacsIngestor = new Function(this, 'GDACSIngestor', {
      functionName: 'dap-gdacs-ingestor',
      runtime: Runtime.PYTHON_3_11,
      architecture: Architecture.ARM_64,
      handler: 'gdacs_ingestor.handler',
      code: Code.fromAsset('../../backend/lambdas/data-ingestion'),
      memorySize: 512,
      timeout: Duration.seconds(20),
      environment: {
        KINESIS_STREAM: props.kinesisStream.streamName
      }
    });
    props.kinesisStream.grantWrite(this.gdacsIngestor);
    new Rule(this, 'GDACSIngestorSchedule', {
      schedule: Schedule.rate(Duration.minutes(15)),
      targets: [new LambdaFunction(this.gdacsIngestor)]
    });
  }
}
