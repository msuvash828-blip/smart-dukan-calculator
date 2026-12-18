export interface QuickWeightOption {
  grams: number;
  label: string;
}

export const QUICK_WEIGHTS: QuickWeightOption[] = [
  { grams: 20, label: '20 Gram' },
  { grams: 50, label: '50 Gram' },
  { grams: 100, label: '100 Gram' },
  { grams: 200, label: '200 Gram' },
  { grams: 250, label: '250 Gram' },
  { grams: 500, label: '500 Gram' },
  { grams: 750, label: '750 Gram' },
  { grams: 1000, label: '1 KG' },
];

export const QUICK_MONEY_PRESETS: number[] = [10, 20, 50, 100, 200, 500];

/**
 * Formula: Price = (Weight in grams * KG price) / 1000
 */
export function calculatePriceFromGrams(grams: number, kgPrice: number): number {
  if (!Number.isFinite(grams) || !Number.isFinite(kgPrice) || grams <= 0 || kgPrice <= 0) {
    return 0;
  }
  return Number(((grams * kgPrice) / 1000).toFixed(6));
}

/**
 * Formula: Weight = (Customer money * 1000) / KG price
 */
export function calculateGramsFromMoney(money: number, kgPrice: number): number {
  if (!Number.isFinite(money) || !Number.isFinite(kgPrice) || money <= 0 || kgPrice <= 0) {
    return 0;
  }
  return Number(((money * 1000) / kgPrice).toFixed(6));
}

/**
 * Formats Rupee values cleanly using Nepali/Indian grouping:
 * - Whole numbers omit trailing .00 (e.g. Rs. 6, Rs. 120)
 * - Fractional values display 2 decimals (e.g. Rs. 2.40, Rs. 147.60)
 */
export function formatRupees(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return '0';
  }
  const rounded = Math.round((amount + Number.EPSILON) * 100) / 100;
  if (Math.abs(rounded - Math.round(rounded)) < 1e-9) {
    return Math.round(rounded).toLocaleString('en-IN');
  }
  return rounded.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Formats gram quantities cleanly:
 * - Whole numbers omit trailing .00 (e.g. 500, 1,230)
 * - Fractional values display 2 decimals (e.g. 416.67)
 */
export function formatGrams(grams: number): string {
  if (!Number.isFinite(grams) || grams <= 0) {
    return '0';
  }
  const rounded = Math.round((grams + Number.EPSILON) * 100) / 100;
  if (Math.abs(rounded - Math.round(rounded)) < 1e-9) {
    return Math.round(rounded).toLocaleString('en-IN');
  }
  return rounded.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Returns a human-friendly kg + g breakdown when weight is >= 1000g.
 */
export function formatKgBreakdown(grams: number): string | null {
  if (!Number.isFinite(grams) || grams < 1000) {
    return null;
  }
  const rounded = Math.round((grams + Number.EPSILON) * 100) / 100;
  const kgs = Math.floor(rounded / 1000);
  const remGrams = Math.round((rounded - kgs * 1000 + Number.EPSILON) * 100) / 100;
  if (remGrams <= 0) {
    return `${kgs.toLocaleString('en-IN')} kg`;
  }
  return `${kgs.toLocaleString('en-IN')} kg ${formatGrams(remGrams)} g`;
}

/**
 * Safely parses a positive numeric string from a text/number input.
 */
export function parsePositiveNumber(value: string): number {
  if (!value.trim()) return 0;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return parsed;
}
