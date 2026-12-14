import { NextResponse } from 'next/server';
import { calcTotals, checkoutSchema, menus, outlets } from '@kizuna/shared';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body harus JSON yang valid' }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Data pesanan tidak valid', issues: parsed.error.issues.map((issue) => ({ path: issue.path, message: issue.message })) },
      { status: 422 }
    );
  }

  const data = parsed.data;
  const outlet = outlets.find((item) => item.code === data.outletCode);
  if (!outlet) return NextResponse.json({ error: 'Outlet tidak ditemukan' }, { status: 404 });

  const lines = data.lines.map((line) => {
    const menu = menus.find((item) => item.id === line.id);
    if (!menu) return null;
    return { price: menu.price, qty: line.qty };
  });

  if (lines.some((line) => line === null)) {
    return NextResponse.json({ error: 'Ada item yang tidak tersedia' }, { status: 409 });
  }

  const promoValid = (data.promoCode ?? '').toUpperCase() === 'KIZUNA10';
  const totals = calcTotals({
    lines: lines as { price: number; qty: number }[],
    promoValid,
    usePoints: data.usePoints
  });

  const orderId = `KZ-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

  // Production: persist via NestJS orders module + Midtrans Snap transaction.
  return NextResponse.json({
    orderId,
    totals,
    outletName: outlet.name,
    pointsEarned: totals.pointsEarned,
    payment: { provider: 'midtrans-sandbox', method: data.paymentMethod, status: 'pending' }
  });
}
