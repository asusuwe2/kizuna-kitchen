import { describe, expect, it } from 'vitest';
import {
  canApplyPaymentStatus,
  paymentStatusFromMidtrans,
  paymentStatusFromMidtransSnap
} from '../../api/src/modules/payment-state';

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

  it('maps a completed Snap transaction response to paid', () => {
    expect(paymentStatusFromMidtransSnap(409, { error_messages: ['transaction has been succeed'] })).toBe('paid');
  });

  it('maps a pending Snap transaction response to pending', () => {
    expect(paymentStatusFromMidtransSnap(200, { result: { transaction_status: 'pending' } })).toBe(
      'pending_payment'
    );
  });
});
