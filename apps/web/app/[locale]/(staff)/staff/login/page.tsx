import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { StaffLogin } from '@/components/staff-login';

export const metadata: Metadata = { title: 'Portal karyawan — Kizuna Kitchen', robots: { index: false } };

export default async function StaffLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <StaffLogin />;
}
