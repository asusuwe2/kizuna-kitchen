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

export function paymentStatusFromMidtransSnap(
  statusCode: number,
  payload: unknown
): PaymentOrderStatus | null {
  if (
    statusCode === 409 &&
    typeof payload === 'object' &&
    payload !== null &&
    'error_messages' in payload &&
    Array.isArray(payload.error_messages) &&
    payload.error_messages.some((message) => message === 'transaction has been succeed')
  ) {
    return 'paid';
  }

  if (statusCode !== 200 || typeof payload !== 'object' || payload === null || !('result' in payload)) {
    return null;
  }
  const result = payload.result;
  if (typeof result !== 'object' || result === null || !('transaction_status' in result)) return null;
  if (typeof result.transaction_status !== 'string') return null;
  return paymentStatusFromMidtrans(result.transaction_status);
}
