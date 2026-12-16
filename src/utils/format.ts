import type {Range} from '@/types/domain';

export function formatRange(r?: Range, unit = ''): string {
  if (!r) return '—';
  if (r.min === r.max) return `${r.min}${unit}`;
  return `${r.min}–${r.max}${unit}`;
}

export function formatYears(r?: Range): string {
  if (!r) return '—';
  return `${formatRange(r)} yr`;
}

export function formatWeight(r?: Range): string {
  if (!r) return '—';
  return `${formatRange(r)} kg`;
}

export function formatHeight(r?: Range): string {
  if (!r) return '—';
  return `${formatRange(r)} cm`;
}

export function titleCase(input: string): string {
  return input
    .split(/[\s_-]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function normalizeText(input: string): string {
  return input.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
}
