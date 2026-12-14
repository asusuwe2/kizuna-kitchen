import { render } from '@react-email/render';
import { ReceiptEmail } from '@/emails/receipt';

export async function renderReceiptEmail(props: Parameters<typeof ReceiptEmail>[0]) {
  return render(<ReceiptEmail {...props} />);
}