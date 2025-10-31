import { Duration, RemovalPolicy, Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Stream } from 'aws-cdk-lib/aws-kinesis';
import { Bucket, BucketEncryption, BlockPublicAccess, StorageClass } from 'aws-cdk-lib/aws-s3';
import { AttributeType, BillingMode, StreamViewType, Table } from 'aws-cdk-lib/aws-dynamodb';

export class DataStack extends Stack {
  public readonly kinesisStream: Stream;
  public readonly rawBucket: Bucket;
  public readonly eventsTable: Table;

  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    this.kinesisStream = new Stream(this, 'RawStream', {
      streamName: 'disaster-raw-stream',
      shardCount: 1,
      retentionPeriod: Duration.hours(24)
    });

    this.rawBucket = new Bucket(this, 'RawDataBucket', {
      encryption: BucketEncryption.S3_MANAGED,
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      lifecycleRules: [
        { id: 'IA-30d', transitions: [{ storageClass: StorageClass.INFREQUENT_ACCESS, transitionAfter: Duration.days(30) }] }
      ],
      removalPolicy: RemovalPolicy.RETAIN
    });

    this.eventsTable = new Table(this, 'DisasterEvents', {
      tableName: 'DisasterEvents',
      partitionKey: { name: 'event_id', type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.RETAIN,
      timeToLiveAttribute: 'expires_at',
      stream: StreamViewType.NEW_AND_OLD_IMAGES
    });

    this.eventsTable.addGlobalSecondaryIndex({
      indexName: 'byTypeTime',
      partitionKey: { name: 'type', type: AttributeType.STRING },
      sortKey: { name: 'timestamp', type: AttributeType.STRING }
    });

    this.eventsTable.addGlobalSecondaryIndex({
      indexName: 'byRegionTime',
      partitionKey: { name: 'region_code', type: AttributeType.STRING },
      sortKey: { name: 'timestamp', type: AttributeType.STRING }
    });

    this.eventsTable.addGlobalSecondaryIndex({
      indexName: 'byGeohash',
      partitionKey: { name: 'geohash_prefix', type: AttributeType.STRING },
      sortKey: { name: 'timestamp', type: AttributeType.STRING }
    });
  }
}
