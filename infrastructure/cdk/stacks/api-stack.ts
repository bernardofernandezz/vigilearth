import { CfnOutput, Duration, Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Table } from 'aws-cdk-lib/aws-dynamodb';
import { GraphqlApi, SchemaFile, AuthorizationType, FieldLogLevel, MappingTemplate } from 'aws-cdk-lib/aws-appsync';
import { join } from 'path';
import { Architecture, Code, Function, Runtime, StartingPosition } from 'aws-cdk-lib/aws-lambda';
import { DynamoEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';

interface ApiStackProps extends StackProps {
  eventsTable: Table;
}

export class ApiStack extends Stack {
  public readonly api: GraphqlApi;

  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    this.api = new GraphqlApi(this, 'DisasterApi', {
      name: 'disaster-alerts-api',
      schema: SchemaFile.fromAsset(join(__dirname, '..', 'schema.graphql')),
      authorizationConfig: {
        defaultAuthorization: { authorizationType: AuthorizationType.API_KEY }
      },
      logConfig: { fieldLogLevel: FieldLogLevel.ERROR }
    });

    const ds = this.api.addDynamoDbDataSource('EventsDS', props.eventsTable);

    // Query resolvers
    ds.createResolver('EventsByTypeTime', {
      typeName: 'Query',
      fieldName: 'eventsByType',
      requestMappingTemplate: MappingTemplate.fromString(`{
        "version": "2017-02-28",
        "operation": "Query",
        "index": "byTypeTime",
        "query": {
          "expression": "#type = :type",
          "expressionNames": {"#type": "type"},
          "expressionValues": {":type": $util.dynamodb.toDynamoDBJson($ctx.args.type)}
        },
        "scanIndexForward": false,
        "limit": $util.defaultIfNull($ctx.args.limit, 50)
      }`),
      responseMappingTemplate: MappingTemplate.fromString(`$util.toJson($ctx.result.items)`) 
    });

    ds.createResolver('EventsByRegionTime', {
      typeName: 'Query',
      fieldName: 'eventsByRegion',
      requestMappingTemplate: MappingTemplate.fromString(`{
        "version": "2017-02-28",
        "operation": "Query",
        "index": "byRegionTime",
        "query": {
          "expression": "#region = :r",
          "expressionNames": {"#region": "region_code"},
          "expressionValues": {":r": $util.dynamodb.toDynamoDBJson($ctx.args.region_code)}
        },
        "scanIndexForward": false,
        "limit": $util.defaultIfNull($ctx.args.limit, 50)
      }`),
      responseMappingTemplate: MappingTemplate.fromString(`$util.toJson($ctx.result.items)`) 
    });

    // None DS for publishEvent
    const noneDs = this.api.addNoneDataSource('NoneDS');
    noneDs.createResolver('PublishEventResolver', {
      typeName: 'Mutation',
      fieldName: 'publishEvent',
      requestMappingTemplate: MappingTemplate.fromString(`{ "version": "2017-02-28", "payload": $util.toJson($ctx.args.event) }`),
      responseMappingTemplate: MappingTemplate.fromString(`$util.toJson($ctx.args.event)`) 
    });

    // Publisher Lambda: DynamoDB Stream -> AppSync publish
    const publisher = new Function(this, 'AppSyncPublisher', {
      functionName: 'dap-appsync-publisher',
      runtime: Runtime.PYTHON_3_11,
      architecture: Architecture.ARM_64,
      handler: 'publish.handler',
      code: Code.fromAsset('../../backend/lambdas/appsync-publisher'),
      timeout: Duration.seconds(20),
      environment: {
        APPSYNC_URL: this.api.graphqlUrl,
        APPSYNC_API_KEY: this.api.apiKey || ''
      }
    });

    publisher.addEventSource(new DynamoEventSource(props.eventsTable, {
      startingPosition: StartingPosition.LATEST,
      batchSize: 50,
      bisectBatchOnError: true,
      retryAttempts: 3
    }));

    new CfnOutput(this, 'AppSyncUrl', { value: this.api.graphqlUrl });
    new CfnOutput(this, 'AppSyncApiKey', { value: this.api.apiKey || '' });
    new CfnOutput(this, 'AppSyncRegion', { value: this.region });
  }
}
