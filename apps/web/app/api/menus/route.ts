import { NextResponse } from 'next/server';
import { menuListSchema, menus } from '@kizuna/shared';

export async function GET() {
  const payload = menuListSchema.parse(menus);
  return NextResponse.json(payload, {
    headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' }
  });
}
