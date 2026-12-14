'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useSession } from '@/stores/session';
import { QrCodeIcon } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { tierFor } from '@/lib/tier';
import { sakuraBurst } from '@/lib/sakura';
import { cn } from '@/lib/utils';

const REWARDS = [
  { kanji: '餃', name: 'Gyoza gratis (6 pcs)', points: 250 },
  { kanji: '茶', name: 'Matcha latte gratis', points: 300 },
  { kanji: '菓', name: 'Matcha chiffon slice', points: 450 },
  { kanji: '布', name: 'Tote bag Kizuna', points: 1200 },
  { kanji: '膳', name: 'Omakase set berdua', points: 3000 }
];

const MISSIONS = [
  { title: 'Makan bersama 4 orang', points: 100, progress: 100, note: 'Satu struk dine-in minimal 4 tamu.' },
  { title: 'Jelajah 3 outlet berbeda', points: 150, progress: 33, note: 'Tiga outlet dalam satu bulan.' },
  { title: 'Check-in 5 hari berturut', points: 75, progress: 60, note: 'Tunjukkan kartu di kasir setiap kunjungan.' }
];

const LADDER = [
  { name: 'Tomodachi 友達', range: '0 – 999', kanji: '友' },
  { name: 'Nakama 仲間', range: '1.000 – 4.999', kanji: '仲' },
  { name: 'Kazoku 家族', range: '5.000+', kanji: '家' }
];

export function CircleView() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const t = useTranslations('circle');
  const member = useSession((state) => state.member);
  const setMember = useSession((state) => state.setMember);
  const addPoints = useSession((state) => state.addPoints);
  const redeemPoints = useSession((state) => state.redeemPoints);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [lastRedeemed, setLastRedeemed] = useState<string | null>(null);

  if (!mounted || !member) {
    return (
      <div className="lacquer relative overflow-hidden border border-border px-6 py-14 text-center sm:px-12">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
        <div className="relative">
          <span className="seal mx-auto size-14 text-xl">絆</span>
          <h2 className="mt-7 font-serif text-[clamp(1.7rem,3.4vw,2.6rem)] text-foreground">{t('loginPrompt')}</h2>
          <p className="mx-auto mt-4 max-w-md text-[0.88rem] leading-8 text-foreground/55">Poin, tier, dan hadiah tersimpan di akun Anda.</p>
          <Button asChild variant="gold" className="mt-8">
            <Link href="/login">{t('loginCta')}</Link>
          </Button>

          <div className="mt-8 mx-auto max-w-sm space-y-2 text-left">
            <p className="text-[0.62rem] tracking-[0.2em] text-foreground/40 uppercase">Atau daftar (lokal)</p>
            <input value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Nama" className="h-9 w-full rounded-[0.25rem] border border-border bg-card px-4 text-sm outline-none focus-visible:border-indigo/55" />
            <input value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="Email" className="h-9 w-full rounded-[0.25rem] border border-border bg-card px-4 text-sm outline-none focus-visible:border-indigo/55" />
            <Button size="sm" className="w-full" onClick={() => {
              if (!regName || !regEmail) return;
              setMember({ code: `KZ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, name: regName, username: regName.toLowerCase().replace(/\s/g, ''), email: regEmail, points: 100, stamps: 1, joinedAt: new Date().toISOString().slice(0, 10), phone: '', birthday: '', city: '', address: '', allergies: '', spice: 'medium' });
              toast.success('Terdaftar di Kizuna Circle (lokal)');
            }}>Daftar</Button>
          </div>

          <div className="mt-12 grid gap-px overflow-hidden rounded-[0.4rem] border border-border bg-border text-left sm:grid-cols-3">
            {LADDER.map((item) => (
              <div key={item.name} className="bg-brand-black/40 px-5 py-6">
                <span className="font-serif text-2xl text-gold/25">{item.kanji}</span>
                <p className="mt-3 font-serif text-[0.95rem] text-foreground">{item.name}</p>
                <p className="mt-1 text-[0.6rem] tracking-[0.16em] text-foreground/40 uppercase">{item.range} poin</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const tier = tierFor(member.points);
  const progress = Math.max(0, Math.min(100, ((member.points - tier.base) / (tier.max - tier.base)) * 100));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="lacquer relative overflow-hidden border border-border p-7 text-foreground lg:sticky lg:top-28"
      >
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
        <span className="seal absolute top-5 right-5 size-9 text-xs">会</span>
        <div className="relative">
          <p className="text-[0.54rem] tracking-[0.34em] text-gold uppercase">{tier.name}</p>
          <h2 className="mt-3 font-serif text-[1.7rem] leading-tight">{member.name}</h2>
          <p className="mt-1 text-[0.66rem] tracking-[0.14em] text-foreground/40">{member.code}</p>

          <p className="mt-8 font-serif text-[3.4rem] leading-none text-gold">{member.points}</p>
          <p className="mt-1 text-[0.58rem] tracking-[0.28em] text-foreground/45 uppercase">{t('points')}</p>

          <div className="mt-7 flex items-center gap-4">
            <svg viewBox="0 0 80 80" className="size-20 shrink-0 -rotate-90" aria-hidden="true">
              <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="4" className="text-foreground/12" />
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${(progress / 100) * 213.6} 213.6`}
                className="text-gold transition-all duration-700"
              />
              <text x="40" y="44" textAnchor="middle" className="fill-current text-[0.6rem] font-serif" transform="rotate(90 40 40)">
                {Math.round(progress)}%
              </text>
            </svg>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between text-[0.58rem] tracking-[0.14em] text-foreground/45 uppercase">
                <span>{t('tier')}</span>
                <span>{tier.next ?? '—'}</span>
              </div>
              <p className="mt-2 text-[0.66rem] text-foreground/45">
                {tier.next ? `${tier.max - member.points} ${t('toNext')} ${tier.next}` : 'Tingkat tertinggi'}
              </p>
            </div>
          </div>

          <div className="mt-7 border-t border-foreground/10 pt-5">
            <div className="flex items-baseline justify-between">
              <p className="text-[0.54rem] tracking-[0.26em] text-foreground/45 uppercase">{t('stamps')}</p>
              <p className="text-[0.62rem] text-foreground/40">{member.stamps}/9</p>
            </div>
            <div className="mt-3 flex gap-1.5">
              {Array.from({ length: 9 }, (_, index) => (
                <span
                  key={index}
                  className={cn('size-[18px] rounded-full border', index < member.stamps ? 'border-indigo bg-indigo/80' : 'border-border')}
                />
              ))}
            </div>
            <p className="mt-2.5 text-[0.62rem] leading-5 text-foreground/40">{t('stampsNote')}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              addPoints(250);
              sakuraBurst(12);
              toast.success('+250 poin');
            }}
            className="mt-6 text-[0.58rem] tracking-[0.2em] text-gold/80 uppercase transition-colors hover:text-gold"
          >
            {t('simulate')} ↗
          </button>
        </div>
      </motion.div>

      <div className="space-y-10">
        <section>
          <div className="flex items-baseline justify-between">
            <h3 className="eyebrow text-[0.54rem]">{t('benefits')}</h3>
            <span className="text-[0.58rem] tracking-[0.16em] text-muted-foreground uppercase">{t('tier')}</span>
          </div>
          <ol className="mt-4 divide-y divide-border border-y border-border">
            {LADDER.map((item, index) => {
              const active = tier.name.startsWith(item.name.split(' ')[0]);
              return (
                <li
                  key={item.name}
                  className={cn('flex items-center gap-5 py-4 transition-colors', active && 'bg-indigo/[0.05]')}
                >
                  <span className={cn('font-roman text-[0.72rem] tracking-[0.2em]', active ? 'text-indigo' : 'text-hinoki/70')}>
                    0{index + 1}
                  </span>
                  <span className="font-serif text-2xl text-gold/20">{item.kanji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-[0.98rem]">{item.name}</span>
                    <span className="text-[0.62rem] tracking-[0.12em] text-muted-foreground uppercase">{item.range} poin</span>
                  </span>
                  {active && <span className="text-[0.54rem] tracking-[0.2em] text-vermilion uppercase">Anda</span>}
                </li>
              );
            })}
          </ol>
        </section>

        <section>
          <h3 className="eyebrow text-[0.54rem]">{t('rewards')}</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {REWARDS.map((reward) => {
              const canRedeem = member.points >= reward.points;
              return (
                <div key={reward.name} className="card-lift flex flex-col rounded-[0.35rem] border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-serif text-2xl text-gold/30">{reward.kanji}</span>
                    <span className="text-[0.6rem] tracking-[0.14em] text-muted-foreground uppercase">{reward.points} poin</span>
                  </div>
                  <p className="mt-3 flex-1 font-serif text-[0.92rem] leading-snug">{reward.name}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-4 w-full"
                    disabled={!canRedeem}
                    onClick={() => {
                      redeemPoints(reward.points);
                      setLastRedeemed(reward.name);
                      toast.success(`${reward.name} — ${t('redeem')}`);
                    }}
                  >
                    {canRedeem ? t('redeem') : t('notEnough')}
                  </Button>
                </div>
              );
            })}
          </div>
          {lastRedeemed && <p className="mt-3 text-[0.68rem] text-muted-foreground">Terakhir ditukar: {lastRedeemed}</p>}
        </section>

        <section>
          <h3 className="eyebrow text-[0.54rem]">{t('missions')}</h3>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {MISSIONS.map((mission) => (
              <li key={mission.title} className="py-4">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-serif text-[0.95rem]">{mission.title}</p>
                  <span className="text-[0.6rem] tracking-[0.14em] text-gold uppercase">+{mission.points}</span>
                </div>
                <p className="mt-1 text-[0.68rem] text-muted-foreground">{mission.note}</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-[2px] flex-1 bg-hinoki/15">
                    <div className="h-full bg-hinoki/70" style={{ width: `${mission.progress}%` }} />
                  </div>
                  <span className="text-[0.58rem] text-muted-foreground">{mission.progress}%</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="eyebrow text-[0.54rem]">QR member & flash promo (lokal)</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[0.4rem] border border-hinoki/35 bg-secondary/30 p-4 text-center">
              <div className="mx-auto grid size-24 place-items-center rounded-full border border-hinoki/45 bg-card font-roman text-[0.75rem] tracking-[0.08em] text-foreground">{member.code}</div>
              <p className="mt-2 text-xs text-muted-foreground">Kartu digital Kizuna Circle</p>
              <p className="text-[0.6rem] text-gold">Tunjukkan di kasir untuk poin</p>
            </div>
            <div className="rounded-[0.4rem] border border-vermilion/30 bg-vermilion/[0.04] p-4">
              <p className="font-serif text-sm">Flash promo: Matcha latte 50% (14:00–16:00)</p>
              <Button size="sm" className="mt-2" onClick={() => { addPoints(50); toast.success('+50 poin (flash promo)'); }}>Klaim</Button>
            </div>
          </div>
        </section>

        <section>
          <h3 className="eyebrow text-[0.54rem]">Family account (lokal)</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {['Ayah', 'Ibu', 'Anak 1'].map((f) => (
              <li key={f} className="flex justify-between border-b border-foreground/10 pb-2">
                <span>{f}</span>
                <span className="text-gold">+120 poin</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="eyebrow text-[0.54rem]">Wrapped (lokal)</h3>
          <div className="mt-3 space-y-1 rounded-[0.4rem] border border-border bg-secondary/25 p-4 text-sm">
            <p>Pesanan favorit: Tonkotsu Ramen</p>
            <p>Outlet favorit: Senayan City</p>
            <p>Total kunjungan: 12x · Total poin: {member.points}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
