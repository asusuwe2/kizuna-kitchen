import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { StaffShell } from '@/components/staff-shell';

export const metadata: Metadata = { title: 'Ruang kerja staf — Kizuna Kitchen', robots: { index: false } };

export default async function StaffPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <StaffShell />;
}
