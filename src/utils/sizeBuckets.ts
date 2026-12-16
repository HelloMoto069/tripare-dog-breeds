import type {Range} from '@/types/api';
import type {SizeBand} from '@/types/domain';

/**
 * Derive a size band from male/female weight ranges in KILOGRAMS (the Dog API
 * ships SI units; our `Range` here is the raw one from the attributes).
 *
 * Buckets: small <10 kg, medium 10–25 kg, large 25–40 kg, giant ≥40 kg.
 * We average male+female midpoints so breeds with strong dimorphism don't
 * wobble between buckets.
 */
export function sizeBandFromWeight(male?: Range, female?: Range): SizeBand {
  const midpoint = (r?: Range) => {
    if (!r) return undefined;
    const min = r.min ?? r.max;
    const max = r.max ?? r.min;
    if (min === undefined || max === undefined) return undefined;
    return (min + max) / 2;
  };
  const m = midpoint(male);
  const f = midpoint(female);
  const avg =
    m !== undefined && f !== undefined
      ? (m + f) / 2
      : m !== undefined
        ? m
        : f !== undefined
          ? f
          : // Unknown weights: assume medium so unfilterable rows don't vanish.
            15;

  if (avg < 10) return 'small';
  if (avg < 25) return 'medium';
  if (avg < 40) return 'large';
  return 'giant';
}

export const SIZE_BAND_ORDER: SizeBand[] = ['small', 'medium', 'large', 'giant'];

export const SIZE_BAND_LABEL: Record<SizeBand, string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  giant: 'Giant',
};
