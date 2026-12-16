import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Tiny side-table for sync metadata. Lives next to the React Query persister
 * so screens can show "Last synced …" independently of in-memory state.
 */

const LAST_SYNC_KEY = 'tripare.sync.lastSuccessAt';
const LAST_ATTEMPT_KEY = 'tripare.sync.lastAttemptAt';

export async function markSyncSuccess(now: number = Date.now()): Promise<void> {
  await AsyncStorage.setItem(LAST_SYNC_KEY, String(now));
  await AsyncStorage.setItem(LAST_ATTEMPT_KEY, String(now));
}

export async function markSyncAttempt(now: number = Date.now()): Promise<void> {
  await AsyncStorage.setItem(LAST_ATTEMPT_KEY, String(now));
}

export async function readSyncMeta(): Promise<{
  lastSuccessAt: number | null;
  lastAttemptAt: number | null;
}> {
  const pairs = await AsyncStorage.multiGet([LAST_SYNC_KEY, LAST_ATTEMPT_KEY]);
  const s = pairs[0]?.[1] ?? null;
  const a = pairs[1]?.[1] ?? null;
  return {
    lastSuccessAt: s ? Number(s) : null,
    lastAttemptAt: a ? Number(a) : null,
  };
}
