from pydantic import BaseModel, Field
from typing import Optional, List

class CanonicalEvent(BaseModel):
    event_id: str
    type: str
    source: str
    timestamp: str
    lat: float
    lon: float
    geohash: str
    geohash_prefix: str
    severity: Optional[float] = None
    relevance_score: Optional[float] = None
    processed: bool = True
    summary: Optional[str] = None
    raw_s3_key: Optional[str] = None
    media_s3_keys: Optional[List[str]] = None
    region_code: Optional[str] = None
    content_hash: str = Field(...)
    expires_at: Optional[int] = None
