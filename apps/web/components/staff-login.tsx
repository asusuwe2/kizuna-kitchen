'use client';

import { useEffect, useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { LockIcon } from 'lucide-react';
import { staffIdSchema } from '@kizuna/shared';
import { ApiError, api } from '@/lib/api';
import { useStaff, ROLE_LABEL, type StaffRole } from '@/stores/staff';
import { sakuraBurst } from '@/lib/sakura';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const DEMO_IDS = ['KZ-GI-WTR01', 'KZ-GI-KSR01', 'KZ-GI-CHF01', 'KZ-GI-INV01', 'KZ-GI-MGR01', 'KZ-GI-FIN01', 'KZ-HQ-OWN01', 'KZ-HQ-HRD01', 'KZ-HQ-MKT01'];

const HOME_BY_ROLE: Partial<Record<StaffRole, string>> = { owner: '/owner', hrd: '/hrd', marketing: '/marketing' };

export function StaffLogin() {
  const router = useRouter();
  const setStaff = useStaff((state) => state.setStaff);
  const [staffId, setStaffId] = useState('KZ-GI-WTR01');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(true), []);

  async function signIn() {
    const parsed = staffIdSchema.safeParse(staffId);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'ID karyawan tidak valid.');
      return;
    }
    if (!/^\d{6}$/.test(pin)) {
      setError('PIN harus 6 digit angka.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { user } = await api<{
        user: { sub: string; kind: string; role: StaffRole; outletCode?: string; outletName?: string };
      }>('/auth/pin/staff', {
        method: 'POST',
        body: { staffId: parsed.data, pin }
      });
      if (user.kind !== 'staff' || !user.outletCode) {
        setError('ID ini bukan akun karyawan.');
        return;
      }
      setStaff({
        sub: user.sub,
        role: user.role,
        outletCode: user.outletCode,
        outletName: user.outletName ?? user.outletCode
      });
      sakuraBurst(16);
      router.replace(HOME_BY_ROLE[user.role] ?? '/staff');
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : 'Gagal masuk. Periksa koneksi API.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-background text-foreground">
      <div className="hero-grid pointer-events-none fixed inset-0 opacity-[0.14]" aria-hidden="true" />
      <div className="pointer-events-none fixed -top-40 -left-32 size-[36rem] rounded-full bg-vermilion/15 blur-[130px]" aria-hidden="true" />
      <div className="pointer-events-none fixed -right-32 bottom-0 size-[30rem] rounded-full bg-lilac/15 blur-[130px]" aria-hidden="true" />

      <div className="relative mx-auto grid min-h-full max-w-[1100px] items-center gap-10 px-4 py-10 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <section className="hidden lg:block">
          <span className="seal size-11 text-base">絆</span>
          <p className="mt-7 text-[0.58rem] tracking-[0.3em] text-gold uppercase">Portal karyawan</p>
          <h1 className="mt-4 max-w-[15ch] font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.1] text-foreground">
            Satu pintu untuk operasional outlet.
          </h1>
          <p className="mt-5 max-w-md text-[0.9rem] leading-8 text-foreground/55">
            Masuk dengan ID karyawan dan PIN untuk membuka POS, Kitchen Display, inventory, dan jadwal sesuai jabatan Anda.
          </p>
          <ul className="mt-8 space-y-3 border-t border-foreground/10 pt-6 text-[0.78rem] text-foreground/60">
            {['Akses dibatasi ke outlet sendiri', 'Modul mengikuti jabatan pada ID', 'Sesi terpisah dari akun pelanggan'].map((item) => (
              <li key={item} className="flex items-baseline gap-3">
                <span className="size-1 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-10 font-serif text-[0.68rem] tracking-[0.22em] text-gold/60">KIZUNA KITCHEN · STAFF ONLY</p>
        </section>

        <section className="w-full rounded-[2rem] border border-foreground/12 bg-card dark:bg-[linear-gradient(160deg,#191026_0%,#110a1c_65%,#160d22_100%)] p-6 shadow-[0_50px_140px_-60px_rgba(255,92,61,0.35)] sm:p-9">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[0.54rem] tracking-[0.26em] text-gold uppercase">Ruang kerja staf</p>
              <h2 className="mt-2 font-serif text-2xl text-foreground">Masuk portal karyawan</h2>
            </div>
            <span className="grid size-11 place-items-center rounded-full border border-gold/30 bg-gold/10 text-gold">
              <LockIcon className="size-4" />
            </span>
          </div>

          <p className="mt-4 rounded-xl border border-foreground/10 bg-foreground/[0.03] p-3.5 text-[0.7rem] leading-5 text-muted-foreground">
            Halaman ini terpisah dari akun pelanggan. Gunakan ID dan PIN dari HRD. Akun demo memakai PIN 123456.
          </p>

          <form
            className="mt-5 space-y-4"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void signIn();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="staff-portal-id">ID karyawan</Label>
              <Input
                id="staff-portal-id"
                value={staffId}
                onChange={(event) => {
                  setStaffId(event.target.value.toUpperCase());
                  setError(null);
                }}
                autoComplete="username"
                placeholder="KZ-GI-WTR01"
                className="font-mono tracking-[0.08em] uppercase"
              />
              <p className="text-[0.62rem] text-muted-foreground">Format: KZ-{'{OUTLET}'}-{'{JABATAN}{NN}'}</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="staff-portal-pin">PIN 6 digit</Label>
              <Input
                id="staff-portal-pin"
                type="password"
                inputMode="numeric"
                autoComplete="current-password"
                maxLength={6}
                value={pin}
                onChange={(event) => {
                  setPin(event.target.value.replace(/\D/g, '').slice(0, 6));
                  setError(null);
                }}
                placeholder="••••••"
                className="font-mono tracking-[0.5em]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {DEMO_IDS.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    setStaffId(example);
                    setError(null);
                  }}
                  className={cn(
                    'rounded-full border px-2.5 py-1 font-mono text-[0.58rem] transition-colors',
                    staffId === example
                      ? 'border-gold/45 bg-gold/10 text-gold'
                      : 'border-foreground/10 text-muted-foreground hover:border-gold/40 hover:text-gold'
                  )}
                >
                  {example}
                </button>
              ))}
            </div>

            {error && <p className="text-[0.7rem] text-destructive">{error}</p>}

            <Button type="submit" className="w-full" disabled={!ready || busy || pin.length !== 6}>
              {busy ? 'Memeriksa PIN…' : 'Masuk ke ruang kerja'}
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10 pt-5 text-[0.66rem] text-muted-foreground">
            <span>Sesi staf terpisah dari akun pelanggan.</span>
            <Link href="/" className="text-gold transition-colors hover:text-gold/80">
              Kembali ke situs pelanggan
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
