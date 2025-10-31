# API

## GraphQL (AppSync) Overview
- Query recent events by type/region/time
- Subscribe to new events via filtered subscriptions

### Schema (excerpt)
```graphql
type DisasterEvent {
  event_id: ID!
  type: String!
  source: String!
  timestamp: AWSDateTime!
  lat: Float!
  lon: Float!
  geohash: String!
  severity: Float
  relevance_score: Float
  region_code: String
  summary: String
  media_urls: [AWSURL!]
}

type Subscription {
  onNewEvent(type: String, region_code: String, minSeverity: Float): DisasterEvent
}
```
