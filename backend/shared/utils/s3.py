import json
from typing import Any, Dict
import boto3

_s3 = boto3.client('s3')


def put_json(bucket: str, key: str, obj: Dict[str, Any]):
    _s3.put_object(Bucket=bucket, Key=key, Body=json.dumps(obj).encode('utf-8'), ContentType='application/json')
