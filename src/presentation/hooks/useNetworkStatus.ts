import { useEffect, useState } from 'react';
import { NetworkStatusService } from '@application/sync/NetworkStatusService';

export function useNetworkStatus(): boolean {
  const [online, setOnline] = useState<boolean>(NetworkStatusService.isOnline());

  useEffect(() => {
    return NetworkStatusService.subscribe(setOnline);
  }, []);

  return online;
}
