import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {Typo} from './Text';

type Props = {
  label: string;
  /** API trait scores are 0–5 (exercise_minutes is in minutes; caller re-scales). */
  value: number;
  max?: number;
  unit?: string;
  accentForHigh?: boolean;
};

/**
 * Visual trait meter — 5 pips rather than a raw progress bar to match the
 * "not a table" requirement from the brief and feel more like a rating.
 */
export function TraitBar({label, value, max = 5, unit, accentForHigh = true}: Props) {
  const t = useTheme();
  const clamped = Math.max(0, Math.min(max, value));
  const pips = Array.from({length: max}, (_, i) => i < clamped);
  const activeColor =
    accentForHigh && clamped >= Math.ceil(max * 0.6) ? t.colors.accent : t.colors.text;

  return (
    <View style={styles.row}>
      <Typo variant="body" style={styles.label}>
        {label}
      </Typo>
      <View style={styles.pipRow}>
        {pips.map((on, i) => (
          <View
            key={i}
            style={[
              styles.pip,
              {
                backgroundColor: on ? activeColor : t.colors.border,
                borderRadius: t.radius.xs,
              },
            ]}
          />
        ))}
        <Typo variant="caption" tone="muted" style={{width: 44, textAlign: 'right'}}>
          {unit ? `${value}${unit}` : `${clamped}/${max}`}
        </Typo>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  label: {flex: 1, maxWidth: '45%'},
  pipRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  pip: {width: 20, height: 8},
});
