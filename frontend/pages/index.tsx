import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';

type Event = {
  event_id: string;
  type: string;
  timestamp: string;
  lat: number;
  lon: number;
  severity?: number;
  summary?: string;
};

export default function Home() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_APPSYNC_URL as string;
    const apiKey = process.env.NEXT_PUBLIC_APPSYNC_API_KEY as string;
    if (!url || !apiKey) return;
    const query = `query Q($type: String!, $limit: Int) { eventsByType(type: $type, limit: $limit) { event_id type timestamp lat lon severity summary } }`;
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey },
      body: JSON.stringify({ query, variables: { type: 'earthquake', limit: 100 } })
    })
      .then(r => r.json())
      .then(res => setEvents(res.data?.eventsByType ?? []))
      .catch(() => {});
  }, []);

  return (
    <>
      <Head>
        <title>Disaster Alerts</title>
      </Head>
      <main style={{ height: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}>
        <header style={{ padding: '12px 16px', borderBottom: '1px solid #eee' }}>
          <strong>Global Real-Time Disaster Alerts</strong>
        </header>
        <div ref={mapRef} style={{ flex: 1, background: '#eef3f7', position: 'relative' }}>
          {events.slice(0, 50).map(e => (
            <div key={e.event_id} title={e.summary || e.type} style={{ position: 'absolute', left: '8px', top: '8px', background: '#d33', color: '#fff', padding: '2px 4px', borderRadius: 4 }}>
              {e.type} {e.severity ?? ''}
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
