/**
 * Centralized formatting helpers so currency, percentages, prices and share
 * quantities render consistently across every view. Prefer these over ad-hoc
 * `toFixed` / `toLocaleString` calls.
 */

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/** `1279.1` -> `$1,279.10` (always grouped, fixed decimals). */
export const formatCurrency = (
  value: number | null | undefined,
  { decimals = 2 }: { decimals?: number } = {}
): string => {
  if (!isFiniteNumber(value)) return '$0.00';
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
};

/** Currency with a leading sign, e.g. `+$1,279.10` / `-$999.60` (zero has no sign). */
export const formatSignedCurrency = (
  value: number | null | undefined,
  { decimals = 2 }: { decimals?: number } = {}
): string => {
  if (!isFiniteNumber(value) || value === 0) return formatCurrency(0, { decimals });
  const sign = value > 0 ? '+' : '-';
  return `${sign}${formatCurrency(Math.abs(value), { decimals })}`;
};

/**
 * Compact currency for tight spaces: `$326.3k`, `$1.2M`.
 * Falls back to full formatting below 1,000.
 */
export const formatCompactCurrency = (value: number | null | undefined): string => {
  if (!isFiniteNumber(value)) return '$0';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}k`;
  return `${sign}$${abs.toFixed(0)}`;
};

/** A share/coin price. Sub-dollar values keep more precision. */
export const formatPrice = (value: number | null | undefined): string => {
  if (!isFiniteNumber(value)) return '$0.00';
  const abs = Math.abs(value);
  const decimals = abs > 0 && abs < 1 ? 4 : 2;
  return formatCurrency(value, { decimals });
};

/** `1.9067` -> `1.91%` (no sign). */
export const formatPercent = (
  value: number | null | undefined,
  { decimals = 2 }: { decimals?: number } = {}
): string => {
  if (!isFiniteNumber(value)) return '0.00%';
  return `${value.toFixed(decimals)}%`;
};

/** `1.9067` -> `+1.91%`, `-0.32%`, `0.00%` (zero stays neutral). */
export const formatSignedPercent = (
  value: number | null | undefined,
  { decimals = 2 }: { decimals?: number } = {}
): string => {
  if (!isFiniteNumber(value)) return '0.00%';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
};

/**
 * Share / coin quantities. Whole numbers stay whole; fractional holdings show
 * just enough precision (crypto up to 6 decimals) with trailing zeros trimmed.
 */
export const formatQuantity = (value: number | null | undefined): string => {
  if (!isFiniteNumber(value)) return '0';
  if (Number.isInteger(value)) return value.toLocaleString('en-US');
  const abs = Math.abs(value);
  const decimals = abs < 1 ? 6 : 2;
  return parseFloat(value.toFixed(decimals)).toLocaleString('en-US', {
    maximumFractionDigits: decimals,
  });
};

export type ChangeTone = 'positive' | 'negative' | 'neutral';

/** Zero (and non-numbers) are neutral — never colored green/red. */
export const getChangeTone = (value: number | null | undefined): ChangeTone => {
  if (!isFiniteNumber(value) || value === 0) return 'neutral';
  return value > 0 ? 'positive' : 'negative';
};

/** Semantic text-color class for a delta, neutral for zero. */
export const changeColorClass = (value: number | null | undefined): string => {
  const tone = getChangeTone(value);
  if (tone === 'positive') return 'text-success';
  if (tone === 'negative') return 'text-destructive';
  return 'text-muted-foreground';
};
