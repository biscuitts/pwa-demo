import { useOnlineStatus } from '../hooks/useOnlineStatus';

export default function StatusBanner() {
  const isOnline = useOnlineStatus();

  return (
    <div className={`status-banner ${isOnline ? 'status-online' : 'status-offline'}`}>
      {isOnline ? 'Online (live network)' : 'Offline (using cached data)'}
    </div>
  );
}
