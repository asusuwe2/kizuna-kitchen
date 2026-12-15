import { NextResponse } from 'next/server';
import { outlets } from '@kizuna/shared';

export async function GET() {
  return NextResponse.json(outlets, {
    headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' }
  });
}
