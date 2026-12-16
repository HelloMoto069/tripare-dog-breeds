import React from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {Typo} from '@/components/Text';
import type {Breed} from '@/types/domain';
import {formatHeight, formatWeight, formatYears, titleCase} from '@/utils/format';
import {SIZE_BAND_LABEL} from '@/utils/sizeBuckets';

function Row({label, value}: {label: string; value: string}) {
  const t = useTheme();
  return (
    <View style={[styles.row, {borderBottomColor: t.colors.divider}]}>
      <Typo variant="caption" tone="muted" style={{flex: 1}}>
        {label}
      </Typo>
      <Typo variant="body" style={{flex: 1.6, textAlign: 'right'}}>
        {value}
      </Typo>
    </View>
  );
}

function Card({children}: {children: React.ReactNode}) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: t.colors.surface,
          borderColor: t.colors.border,
          borderRadius: t.radius.lg,
          padding: t.spacing.md,
        },
      ]}>
      {children}
    </View>
  );
}

export function OverviewTab({breed}: {breed: Breed}) {
  const t = useTheme();
  const origin = breed.origin
    ? [breed.origin.country, breed.origin.region, breed.origin.era].filter(Boolean).join(' · ')
    : '—';

  return (
    <ScrollView
      contentContainerStyle={{padding: t.spacing.lg, gap: t.spacing.lg, paddingBottom: t.spacing.xxxl}}>
      {breed.description ? (
        <Typo variant="body" tone="muted" style={{lineHeight: 22}}>
          {breed.description}
        </Typo>
      ) : null}

      <Card>
        <Typo variant="overline" tone="muted" style={{marginBottom: 8}}>
          Vital stats
        </Typo>
        <Row label="Life span" value={formatYears(breed.life)} />
        <Row label="Weight (M)" value={formatWeight(breed.weight.male)} />
        <Row label="Weight (F)" value={formatWeight(breed.weight.female)} />
        {breed.height?.male ? (
          <Row label="Height (M)" value={formatHeight(breed.height.male)} />
        ) : null}
        {breed.height?.female ? (
          <Row label="Height (F)" value={formatHeight(breed.height.female)} />
        ) : null}
        <Row label="Size" value={SIZE_BAND_LABEL[breed.sizeBand]} />
        <Row label="Hypoallergenic" value={breed.hypoallergenic ? 'Yes' : 'No'} />
      </Card>

      <Card>
        <Typo variant="overline" tone="muted" style={{marginBottom: 8}}>
          Lineage
        </Typo>
        <Row label="Group" value={breed.groupName ?? '—'} />
        <Row label="Origin" value={origin} />
        {breed.coatLength || breed.coatType ? (
          <Row
            label="Coat"
            value={[breed.coatType, breed.coatLength]
              .filter(Boolean)
              .map(v => titleCase(v ?? ''))
              .join(' · ')}
          />
        ) : null}
      </Card>

      {breed.other_names.length ? (
        <Card>
          <Typo variant="overline" tone="muted" style={{marginBottom: 8}}>
            Also known as
          </Typo>
          <Typo variant="body">{breed.other_names.join(', ')}</Typo>
        </Card>
      ) : null}

      {breed.recognized_by.length ? (
        <Card>
          <Typo variant="overline" tone="muted" style={{marginBottom: 8}}>
            Recognized by
          </Typo>
          <Typo variant="body">{breed.recognized_by.join(' · ')}</Typo>
        </Card>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
});
