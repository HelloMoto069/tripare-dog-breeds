import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {Typo} from './Text';
import {CloudOffIcon, SparkIcon} from './icons';
import {timeAgo} from '@/utils/relativeTime';

type Props = {
  isOnline: boolean;
  isFetching: boolean;
  lastSuccessAt: number | null;
  hasError: boolean;
  totalRecords?: number;
};

/**
 * Compact sync status strip. Collapses into a single line when idle & fresh.
 * Shows offline + stale states distinctly so users know whether they're
 * seeing live or last-known-good data.
 */
export function SyncBanner({isOnline, isFetching, lastSuccessAt, hasError, totalRecords}: Props) {
  const t = useTheme();

  let tone: 'ok' | 'warn' | 'offline' = 'ok';
  let message = '';
  if (!isOnline) {
    tone = 'offline';
    message = lastSuccessAt
      ? `Offline · showing data from ${timeAgo(lastSuccessAt)}`
      : 'Offline · no cached data yet';
  } else if (isFetching) {
    message = lastSuccessAt ? 'Refreshing…' : 'Loading breeds…';
  } else if (hasError && lastSuccessAt) {
    tone = 'warn';
    message = `Sync failed · showing data from ${timeAgo(lastSuccessAt)}`;
  } else if (lastSuccessAt) {
    message = `Last synced ${timeAgo(lastSuccessAt)}${totalRecords ? ` · ${totalRecords} breeds` : ''}`;
  } else {
    message = 'Preparing offline cache…';
  }

  const color =
    tone === 'offline' ? t.colors.warning : tone === 'warn' ? t.colors.danger : t.colors.textMuted;
  const bg = tone === 'offline' ? t.colors.accentMuted : 'transparent';

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: bg,
          borderRadius: t.radius.pill,
          paddingHorizontal: tone === 'offline' ? t.spacing.md : 0,
          paddingVertical: tone === 'offline' ? t.spacing.xs : 0,
        },
      ]}
      accessibilityRole="text"
      accessibilityLabel={`Sync status: ${message}`}>
      {tone === 'offline' ? (
        <CloudOffIcon size={14} color={color} />
      ) : (
        <SparkIcon size={14} color={isFetching ? t.colors.accent : color} />
      )}
      <Typo variant="caption" tone="muted" style={{color}}>
        {message}
      </Typo>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
