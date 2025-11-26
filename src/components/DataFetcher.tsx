import { useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

type FetchSource = 'network' | 'cache';
interface FetchResult {
  source: FetchSource;
  payload: Record<string, unknown>;
  timestamp: string;
}

const DATA_URL = '/data/example.json';
const CACHE_NAME = 'manual-data-cache';

export default function DataFetcher() {
  const [result, setResult] = useState<FetchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isOnline = useOnlineStatus();

  const handleFetch = async () => {
    setError(null);

    if (!('caches' in window)) {
      setError('Cache API is not supported in this browser.');
      return;
    }

    try {
      if (isOnline) {
        const response = await fetch(DATA_URL, { cache: 'no-store' });
        const payload = (await response.json()) as Record<string, unknown>;
        const cache = await caches.open(CACHE_NAME);
        await cache.put(
          DATA_URL,
          new Response(JSON.stringify(payload), {
            headers: { 'Content-Type': 'application/json' }
          })
        );
        setResult({ source: 'network', payload, timestamp: new Date().toLocaleTimeString() });
        console.log('[App] Cached data after network fetch');
      } else {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(DATA_URL);
        if (!cached) {
          throw new Error('No cached copy available. Fetch while online first.');
        }
        const payload = (await cached.json()) as Record<string, unknown>;
        setResult({ source: 'cache', payload, timestamp: new Date().toLocaleTimeString() });
        console.log('[App] Loaded JSON from Cache API');
      }
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div>
      <p>Manually cache /data/example.json to prove the Cache API works when the network is down.</p>
      <button onClick={handleFetch}>Fetch Data</button>
      {result && (
        <div className="fetch-result">
          <strong>Source:</strong> {result.source === 'network' ? 'Live network' : 'Cache API'} <br />
          <strong>Timestamp:</strong> {result.timestamp}
          <pre>{JSON.stringify(result.payload, null, 2)}</pre>
        </div>
      )}
      {error && <small style={{ color: '#f87171' }}>{error}</small>}
    </div>
  );
}
