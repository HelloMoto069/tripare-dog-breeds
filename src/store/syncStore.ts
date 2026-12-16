import {useEffect} from 'react';
import {create} from 'zustand';
import {readSyncMeta} from '@/storage/syncMeta';

type SyncStore = {
  lastSuccessAt: number | null;
  lastAttemptAt: number | null;
  hydrate: () => Promise<void>;
  recordSuccess: (at: number) => void;
  recordAttempt: (at: number) => void;
};

export const useSyncStore = create<SyncStore>(set => ({
  lastSuccessAt: null,
  lastAttemptAt: null,
  hydrate: async () => {
    const meta = await readSyncMeta();
    set(meta);
  },
  recordSuccess: at => set({lastSuccessAt: at, lastAttemptAt: at}),
  recordAttempt: at => set({lastAttemptAt: at}),
}));

/** Load persisted sync metadata on first mount. */
export function useHydrateSyncStore(): void {
  const hydrate = useSyncStore(s => s.hydrate);
  useEffect(() => {
    hydrate().catch(() => {});
  }, [hydrate]);
}
