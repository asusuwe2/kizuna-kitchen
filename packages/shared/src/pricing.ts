import { POINT_VALUE_IDR, POINTS_PER_RUPIAH, SERVICE_RATE, TAX_RATE } from './catalog';

export interface PricedLine {
  price: number;
  qty: number;
}

export interface TotalsInput {
  lines: PricedLine[];
  promoValid?: boolean;
  usePoints?: boolean;
}

export interface Totals {
  subtotal: number;
  promoDiscount: number;
  pointsDiscount: number;
  tax: number;
  service: number;
  total: number;
  pointsEarned: number;
}

const MAX_PROMO_DISCOUNT = 50_000;
const POINTS_REDEEM_STEP = 250;
const MAX_POINTS_SHARE = 0.5;

/** Deterministic order totals — shared by UI, API and unit tests. */
export function calcTotals({ lines, promoValid = false, usePoints = false }: TotalsInput): Totals {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const promoDiscount = promoValid ? Math.min(subtotal * 0.1, MAX_PROMO_DISCOUNT) : 0;
  const pointsDiscount = usePoints
    ? Math.min(POINTS_REDEEM_STEP * POINT_VALUE_IDR, subtotal * MAX_POINTS_SHARE)
    : 0;
  const taxable = Math.max(0, subtotal - promoDiscount - pointsDiscount);
  const tax = taxable * TAX_RATE;
  const service = taxable * SERVICE_RATE;
  return {
    subtotal,
    promoDiscount,
    pointsDiscount,
    tax,
    service,
    total: Math.round(taxable + tax + service),
    pointsEarned: pointsForTotal(subtotal)
  };
}

export function pointsForTotal(total: number): number {
  return Math.floor(total / POINTS_PER_RUPIAH);
}

export function isStoreOpen(minutesOfDay: number): boolean {
  return minutesOfDay >= 10 * 60 && minutesOfDay < 22 * 60;
}

/** Human readable open/closed countdown used on the home hero. */
export function openStatus(minutesOfDay: number): { open: boolean; label: string } {
  const openMin = 10 * 60;
  const closeMin = 22 * 60;
  if (minutesOfDay >= openMin && minutesOfDay < closeMin) {
    const left = closeMin - minutesOfDay;
    return { open: true, label: `tutup dalam ${Math.floor(left / 60)}j ${left % 60}m` };
  }
  const until = minutesOfDay < openMin ? openMin - minutesOfDay : 24 * 60 - minutesOfDay + openMin;
  return { open: false, label: `buka dalam ${Math.floor(until / 60)}j ${until % 60}m` };
}

export function formatIDR(value: number): string {
  return 'Rp ' + Math.round(value).toLocaleString('id-ID');
}
