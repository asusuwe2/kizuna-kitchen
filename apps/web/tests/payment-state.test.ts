import { describe, expect, it } from 'vitest';
import { canApplyPaymentStatus, paymentStatusFromMidtrans } from '../../api/src/modules/payment-state';

describe('payment status transitions', () => {
  it('allows paid to be set from pending payment', () => {
    expect(canApplyPaymentStatus('pending_payment', 'paid')).toBe(true);
  });

  it('does not let a late pending callback overwrite paid', () => {
    expect(canApplyPaymentStatus('paid', 'pending_payment')).toBe(false);
  });

  it('does not let a late pending callback overwrite cancelled', () => {
    expect(canApplyPaymentStatus('cancelled', 'pending_payment')).toBe(false);
  });

  it('maps settlement to paid', () => {
    expect(paymentStatusFromMidtrans('settlement')).toBe('paid');
  });

  it('keeps challenged capture pending', () => {
    expect(paymentStatusFromMidtrans('capture', 'challenge')).toBe('pending_payment');
  });
});
