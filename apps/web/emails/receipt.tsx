import { Html, Head, Body, Container, Section, Text, Heading, Hr } from '@react-email/components';

export interface ReceiptProps {
  orderCode: string;
  outletName: string;
  total: number;
  items: { name: string; qty: number; price: number }[];
}

export function ReceiptEmail({ orderCode, outletName, total, items }: ReceiptProps) {
  return (
    <Html>
      <Head />
      <Body style={{ fontFamily: 'sans-serif', background: '#f7f3ea', padding: 24 }}>
        <Container style={{ background: '#fff', padding: 24, borderRadius: 12 }}>
          <Heading style={{ color: '#b91c1c' }}>Kizuna Kitchen</Heading>
          <Text>Terima kasih atas pesanan Anda.</Text>
          <Text>
            Kode pesanan: <strong>{orderCode}</strong>
          </Text>
          <Text>Outlet: {outletName}</Text>
          <Hr />
          {items.map((item, idx) => (
            <Section key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text>
                {item.name} × {item.qty}
              </Text>
              <Text>Rp {item.price.toLocaleString('id-ID')}</Text>
            </Section>
          ))}
          <Hr />
          <Text>
            <strong>Total: Rp {total.toLocaleString('id-ID')}</strong>
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default ReceiptEmail;