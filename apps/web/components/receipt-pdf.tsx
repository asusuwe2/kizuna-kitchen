'use client';

import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: 24, fontSize: 11, fontFamily: 'Helvetica' },
  title: { fontSize: 16, marginBottom: 8, color: '#c83836' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  total: { marginTop: 8, fontWeight: 'bold' },
  hr: { borderBottom: '1pt solid #ccc', marginVertical: 8 }
});

export interface ReceiptData {
  orderCode: string;
  outletName: string;
  total: number;
  items: { name: string; qty: number; price: number }[];
}

export function ReceiptDocument({ data }: { data: ReceiptData }) {
  return (
    <Document>
      <Page size="A5" style={styles.page}>
        <Text style={styles.title}>Kizuna Kitchen</Text>
        <Text>Kode: {data.orderCode}</Text>
        <Text>Outlet: {data.outletName}</Text>
        <View style={styles.hr} />
        {data.items.map((item, idx) => (
          <View key={idx} style={styles.row}>
            <Text>
              {item.name} × {item.qty}
            </Text>
            <Text>Rp {item.price.toLocaleString('id-ID')}</Text>
          </View>
        ))}
        <View style={styles.hr} />
        <Text style={styles.total}>Total: Rp {data.total.toLocaleString('id-ID')}</Text>
      </Page>
    </Document>
  );
}

export async function downloadReceiptPdf(data: ReceiptData) {
  const blob = await pdf(<ReceiptDocument data={data} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `struk-${data.orderCode}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}