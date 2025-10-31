import json
from model_loader import get_session


def handler(event, context):
    session = get_session()
    if session is None:
        return { 'relevance_score': 1.0, 'fallback': True }
    # Placeholder: preprocess input and run inference
    return { 'relevance_score': 0.9, 'fallback': False }
