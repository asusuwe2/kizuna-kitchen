export type PaymentOrderStatus = 'pending_payment' | 'paid' | 'cancelled';

export function canApplyPaymentStatus(
  current: string,
  next: PaymentOrderStatus
) {
  return current === 'pending_payment' && current !== next;
}
