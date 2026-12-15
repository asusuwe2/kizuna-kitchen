export type PaymentOrderStatus = 'pending_payment' | 'paid' | 'cancelled';

export function paymentStatusFromMidtrans(
  transactionStatus: string,
  fraudStatus?: string
): PaymentOrderStatus {
  if (['capture', 'settlement'].includes(transactionStatus)) {
    return transactionStatus === 'capture' && fraudStatus === 'challenge'
      ? 'pending_payment'
      : 'paid';
  }
  return ['deny', 'cancel', 'expire', 'failure'].includes(transactionStatus)
    ? 'cancelled'
    : 'pending_payment';
}

export function canApplyPaymentStatus(
  current: string,
  next: PaymentOrderStatus
) {
  return current === 'pending_payment' && current !== next;
}
