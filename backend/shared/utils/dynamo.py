from typing import Any, Dict
import boto3

_dynamo = boto3.resource('dynamodb')


def table(name: str):
    return _dynamo.Table(name)


def put_if_absent(table_name: str, item: Dict[str, Any], attr: str):
    t = table(table_name)
    return t.put_item(Item=item, ConditionExpression=f'attribute_not_exists({attr})')
