import json
import os
import boto3

SNS_TOPIC_ARN = os.getenv('SNS_TOPIC_ARN', '')
sns = boto3.client('sns')


def handler(event, context):
    published = 0
    for record in event.get('Records', []):
        if record.get('eventName') not in ('INSERT', 'MODIFY'):
            continue
        new_image = record.get('dynamodb', {}).get('NewImage', {})
        severity = float(new_image.get('severity', {}).get('N', '0')) if 'severity' in new_image else 0.0
        if severity >= float(os.getenv('ALERT_MIN_SEVERITY', '6.0')) and SNS_TOPIC_ARN:
            msg = {
                'event_id': new_image.get('event_id', {}).get('S'),
                'type': new_image.get('type', {}).get('S'),
                'timestamp': new_image.get('timestamp', {}).get('S'),
                'severity': severity
            }
            sns.publish(TopicArn=SNS_TOPIC_ARN, Message=json.dumps(msg))
            published += 1
    return { 'published': published }
