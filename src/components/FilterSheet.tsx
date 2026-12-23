import React, {useMemo} from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTheme} from '@/theme/ThemeProvider';
import {useFiltersStore} from '@/store/filtersStore';
import {QUERY_KEYS} from '@/storage/queryClient';
import {useQueryClient} from '@tanstack/react-query';
import {Typo} from './Text';
import {Chip} from './Chip';
import {CloseIcon} from './icons';
import {SIZE_BAND_LABEL, SIZE_BAND_ORDER} from '@/utils/sizeBuckets';
import {activeFilterCount} from '@/utils/filter';
import type {Breed, CoatLength, Group, TraitKey} from '@/types/domain';

type Props = {
  visible: boolean;
  onClose: () => void;
  groups: Group[];
};


const COATS: CoatLength[] = ['short', 'medium', 'long', 'hairless'];
const TRAIT_OPTIONS: {key: TraitKey; label: string}[] = [
  {key: 'good_with_children', label: 'Good with kids'},
  {key: 'good_with_dogs', label: 'Good with dogs'},
  {key: 'good_with_strangers', label: 'Good with strangers'},
  {key: 'apartment_friendly', label: 'Apartment friendly'},
  {key: 'trainability', label: 'Trainability'},
];

export function FilterSheet({visible, onClose, groups}: Props) {
  // const [sortBy, setSortBy] = React.useState<'asc' | 'desc'>('asc');

  const t = useTheme();
  const f = useFiltersStore();
  const count = useMemo(() => activeFilterCount(f), [f]);
  const qc = useQueryClient();
  const totalBreeds = qc.getQueryData<Breed[]>(QUERY_KEYS.breedsAll)?.length ?? 0;


  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent>
      <View style={[styles.overlay, {backgroundColor: t.colors.overlay}]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss filters" />
        <SafeAreaView
          edges={['bottom']}
          style={[
            styles.sheet,
            {
              backgroundColor: t.colors.bg,
              borderTopLeftRadius: t.radius.xl,
              borderTopRightRadius: t.radius.xl,
            },
          ]}>
          <View style={[styles.header, {paddingHorizontal: t.spacing.lg}]}>
            <View style={{flex: 1}}>
              <Typo variant="title">Filters</Typo>
              <Typo variant="caption" tone="muted">
                {count > 0
                  ? `${count} active`
                  : totalBreeds
                    ? `Narrow down ${totalBreeds} breeds`
                    : 'Narrow down breeds'}
              </Typo>
            </View>
            <Pressable accessibilityLabel="Close filters" onPress={onClose} hitSlop={10}>
              <CloseIcon color={t.colors.text} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={{padding: t.spacing.lg, gap: t.spacing.xl}}
            keyboardShouldPersistTaps="handled">
            <Group label="Breed group">
              <View style={styles.chipRow}>
                {groups.map(g => (
                  <Chip
                    key={g.id}
                    label={g.name}
                    selected={f.groupIds.includes(g.id)}
                    onPress={() => f.toggleGroup(g.id)}
                  />
                ))}
              </View>
            </Group>

            <Group label="Short by Alphabet">
              <View style={styles.chipRow}>
                {(['asc', 'desc'] as const).map(v => (
                  <Chip
                    key={v}
                    label={v === 'asc' ? 'A-Z' : 'Z-A'}
                    selected={f.sortBy === v}
                    onPress={() => f.setSortBy(v)}
                  />
                ))}
              </View>
            </Group>
            

            <Group label="Size">
              <View style={styles.chipRow}>
                {SIZE_BAND_ORDER.map(s => (
                  <Chip
                    key={s}
                    label={SIZE_BAND_LABEL[s]}
                    selected={f.sizes.includes(s)}
                    onPress={() => f.toggleSize(s)}
                  />
                ))}
              </View>
            </Group>

            <Group label="Coat length">
              <View style={styles.chipRow}>
                {COATS.map(c => (
                  <Chip
                    key={c}
                    label={capitalize(c)}
                    selected={f.coats.includes(c)}
                    onPress={() => f.toggleCoat(c)}
                  />
                ))}
              </View>
            </Group>

            <Group label="Hypoallergenic">
              <View style={styles.chipRow}>
                {(['any', 'yes', 'no'] as const).map(v => (
                  <Chip
                    key={v}
                    label={capitalize(v)}
                    selected={f.hypoallergenic === v}
                    onPress={() => f.setHypoallergenic(v)}
                  />
                ))}
              </View>
            </Group>

            <Group label="Minimum traits (≥ 4/5)">
              <View style={styles.chipRow}>
                {TRAIT_OPTIONS.map(opt => {
                  const active = f.traitFilters.some(x => x.trait === opt.key);
                  return (
                    <Chip
                      key={opt.key}
                      label={opt.label}
                      selected={active}
                      onPress={() =>
                        active ? f.removeTraitFilter(opt.key) : f.setTraitFilter(opt.key, 4)
                      }
                    />
                  );
                })}
              </View>
            </Group>
          </ScrollView>

          <View style={[styles.footer, {padding: t.spacing.lg, borderTopColor: t.colors.border}]}>
            <Pressable
              onPress={() => f.clearAll()}
              accessibilityRole="button"
              style={({pressed}) => [
                styles.footerBtn,
                {
                  backgroundColor: t.colors.surface,
                  borderColor: t.colors.border,
                  borderRadius: t.radius.pill,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}>
              <Typo variant="bodyStrong">Reset</Typo>
            </Pressable>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({pressed}) => [
                styles.footerBtnPrimary,
                {
                  backgroundColor: pressed ? t.colors.accentPressed : t.colors.accent,
                  borderRadius: t.radius.pill,
                },
              ]}>
              <Typo variant="bodyStrong" tone="inverse">
                Show results
              </Typo>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function Group({label, children}: {label: string; children: React.ReactNode}) {
  return (
    <View style={{gap: 10}}>
      <Typo variant="overline" tone="muted">
        {label}
      </Typo>
      {children}
    </View>
  );
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const styles = StyleSheet.create({
  overlay: {flex: 1, justifyContent: 'flex-end'},
  sheet: {maxHeight: '85%', overflow: 'hidden'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  chipRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  footer: {
    flexDirection: 'row',
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  footerBtnPrimary: {
    flex: 2,
    alignItems: 'center',
    paddingVertical: 14,
  },
});
