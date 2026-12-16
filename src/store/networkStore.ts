import {useEffect} from 'react';
import {create} from 'zustand';
import NetInfo, {type NetInfoState} from '@react-native-community/netinfo';
import {useQueryClient} from '@tanstack/react-query';
import {QUERY_KEYS} from '@/storage/queryClient';

type NetworkStore = {
  isOnline: boolean;
  isInternetReachable: boolean | null;
  setFromNetInfo: (s: NetInfoState) => void;
};

export const useNetworkStore = create<NetworkStore>(set => ({
  isOnline: true,
  isInternetReachable: null,
  setFromNetInfo: s =>
    set({
      isOnline: Boolean(s.isConnected),
      isInternetReachable: s.isInternetReachable,
    }),
}));

/**
 * Subscribe to NetInfo once at app root. Also kicks a background sync whenever
 * the device comes back online — React Query's refetchOnReconnect handles
 * active queries, this covers the full picture (e.g. detail queries that
 * aren't currently mounted).
 */
export function useNetworkWatcher(): void {
  const setFromNetInfo = useNetworkStore(s => s.setFromNetInfo);
  const queryClient = useQueryClient();

  useEffect(() => {
    NetInfo.fetch().then(setFromNetInfo).catch(() => {});
    const unsub = NetInfo.addEventListener(state => {
      const wasOnline = useNetworkStore.getState().isOnline;
      setFromNetInfo(state);
      const nowOnline = Boolean(state.isConnected);
      if (!wasOnline && nowOnline) {
        queryClient.invalidateQueries({queryKey: QUERY_KEYS.breedsAll});
        queryClient.invalidateQueries({queryKey: QUERY_KEYS.groups});
      }
    });
    return () => unsub();
  }, [setFromNetInfo, queryClient]);
}
