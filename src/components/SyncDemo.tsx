import { useEffect, useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

type SyncTask = {
  id: string;
  label: string;
};

type BackgroundSyncManager = {
  register: (tag: string) => Promise<void>;
};

const STORAGE_KEY = 'pwa-demo-sync-queue';
const SYNC_TAG = 'demo-background-sync';

export default function SyncDemo() {
  const [tasks, setTasks] = useState<SyncTask[]>(() => {
    if (typeof window === 'undefined') {
      return [];
    }
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored ? (JSON.parse(stored) as SyncTask[]) : [];
    } catch {
      return [];
    }
  });
  const isOnline = useOnlineStatus();

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      return;
    }
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'sync-complete') {
        console.log('[App] Background sync executed (message from SW)');
        setTasks([]);
      }
    };

    const listener: EventListener = (event) => handleMessage(event as MessageEvent);

    navigator.serviceWorker.addEventListener('message', listener);
    return () => navigator.serviceWorker.removeEventListener('message', listener);
  }, []);

  useEffect(() => {
    if (isOnline && tasks.length) {
      triggerBackgroundSync(tasks, 'online-event');
    }
  }, [isOnline, tasks]);

  const queueTask = async () => {
    const newTask: SyncTask = {
      id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : Date.now().toString(),
      label: `Queued at ${new Date().toLocaleTimeString()}`
    };

    const nextQueue = [...tasks, newTask];
    setTasks(nextQueue);
    console.log('[App] Queue Sync Task clicked', nextQueue);

    if (isOnline) {
      await triggerBackgroundSync(nextQueue, 'manual-online');
    } else {
      await notifyServiceWorker(nextQueue);
    }
  };

  return (
    <div>
      <p>Simulate background sync: queue tasks while offline, then reconnect and watch the SW log.</p>
      <button onClick={queueTask}>Queue Sync Task</button>
      <div className="sync-tasks">
        <strong>Queued tasks:</strong>
        {tasks.length ? (
          <ul>
            {tasks.map((task) => (
              <li key={task.id}>{task.label}</li>
            ))}
          </ul>
        ) : (
          <p>Queue is empty. Turn off Wi-Fi, click the button, then go back online.</p>
        )}
      </div>
    </div>
  );
}

async function triggerBackgroundSync(tasks: SyncTask[], source: string) {
  await notifyServiceWorker(tasks);
  if (!('serviceWorker' in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.ready;
    if ('sync' in registration && 'SyncManager' in window) {
      await (registration.sync as BackgroundSyncManager).register(SYNC_TAG);
      console.log('[App] Background sync registered via SyncManager', source);
    } else {
      registration.active?.postMessage({ type: 'trigger-sync' });
      console.log('[App] SyncManager unavailable, triggered manual sync', source);
    }
  } catch (error) {
    console.warn('[App] Failed to register background sync', error);
  }
}

async function notifyServiceWorker(tasks: SyncTask[]) {
  if (!('serviceWorker' in navigator)) return;
  const registration = await navigator.serviceWorker.ready;
  registration.active?.postMessage({ type: 'queue-sync', payload: tasks });
}
