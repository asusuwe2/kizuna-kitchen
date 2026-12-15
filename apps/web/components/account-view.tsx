'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { CheckIcon, LockIcon, LogOutIcon, UserIcon } from 'lucide-react';
import { useSession, type AccountProfile, type Member, type SpiceLevel } from '@/stores/session';
import { ApiError, api } from '@/lib/api';
import { tierFor } from '@/lib/tier';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { cn } from '@/lib/utils';

type Tab = 'profile' | 'security' | 'membership';

const TIERS = [
  { name: 'Tomodachi 友達', range: '0 – 999' },
  { name: 'Nakama 仲間', range: '1.000 – 4.999' },
  { name: 'Kazoku 家族', range: '5.000+' }
];

const REWARDS = [
  { name: 'Gyoza gratis (6 pcs)', points: 250 },
  { name: 'Matcha latte gratis', points: 300 },
  { name: 'Matcha chiffon slice', points: 450 },
  { name: 'Tote bag Kizuna', points: 1200 },
  { name: 'Omakase set berdua', points: 3000 }
];

export function AccountView() {
  const t = useTranslations('account');
  const member = useSession((state) => state.member);
  const setMember = useSession((state) => state.setMember);
  const updateProfile = useSession((state) => state.updateProfile);
  const redeemPoints = useSession((state) => state.redeemPoints);
  const signOut = useSession((state) => state.signOut);

  const [tab, setTab] = useState<Tab>('profile');
  const [form, setForm] = useState(() => member ?? null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('kk-avatar');
      if (raw) setAvatarUrl(raw);
    } catch {}
  }, []);

  function handleAvatar(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setAvatarUrl(url);
      try { localStorage.setItem('kk-avatar', url); } catch {}
    };
    reader.readAsDataURL(file);
  }

  /* After Google redirect the API holds an httpOnly session; hydrate the UI from it. */
  useEffect(() => {
    if (member) {
      setChecking(false);
      return;
    }
    let active = true;
    api<{ member: Member }>('/auth/customer/session')
      .then(({ member: loaded }) => {
        if (!active) return;
        setMember(loaded);
        setForm(loaded);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [member, setMember]);

  if (checking) {
    return (
      <div className="mx-auto max-w-md rounded-[0.5rem] border border-border bg-card px-8 py-14 text-center">
        <span className="mx-auto block size-2 animate-pulse rounded-full bg-gold" />
        <p className="mt-4 text-sm text-muted-foreground">Memuat sesi Anda…</p>
      </div>
    );
  }

  if (!member || !form) {
    return (
      <div className="mx-auto max-w-lg rounded-[0.5rem] border border-border bg-card px-8 py-14 text-center">
        <span className="seal-outline mx-auto size-16 text-2xl">会</span>
        <h2 className="mt-6 font-serif text-2xl">{t('inviteTitle')}</h2>
        <p className="mx-auto mt-3 max-w-sm text-[0.85rem] leading-7 text-muted-foreground">{t('inviteBody')}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/login">{t('signinCta')}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/login">{t('signupCta')}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const tier = tierFor(member.points);
  const progress = Math.min(100, Math.round(((member.points - tier.base) / (tier.max - tier.base)) * 100));
  const initial = member.name.trim().charAt(0).toUpperCase() || '絆';

  function set<K extends keyof AccountProfile>(key: K, value: AccountProfile[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  async function saveProfile() {
    if (!form) return;
    if (!/^[a-zA-Z0-9._-]{3,20}$/.test(form.username.trim())) {
      setProfileError(t('usernameInvalid'));
      return;
    }
    setBusy(true);
    try {
      const { member: updated } = await api<{ member: Member }>('/auth/customer/profile', {
        method: 'PATCH',
        body: {
          name: form.name.trim(),
          username: form.username.trim(),
          phone: form.phone,
          birthday: form.birthday,
          city: form.city,
          address: form.address,
          allergies: form.allergies,
          spice: form.spice
        }
      });
      updateProfile(updated);
      setProfileError(null);
      toast.success(t('saved'));
    } catch (reason) {
      setProfileError(reason instanceof ApiError ? reason.message : t('saveError'));
    } finally {
      setBusy(false);
    }
  }

  async function savePassword() {
    if (!member) return;
    if (passwords.next.length < 8) {
      setPasswordError(t('shortPassword'));
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setPasswordError(t('mismatch'));
      return;
    }
    setBusy(true);
    try {
      await api('/auth/customer/password', {
        method: 'POST',
        body: { current: passwords.current, next: passwords.next }
      });
      setPasswords({ current: '', next: '', confirm: '' });
      setPasswordError(null);
      toast.success(t('passwordChanged'));
    } catch (reason) {
      setPasswordError(reason instanceof ApiError ? reason.message : t('wrongPassword'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
      {/* Membership card */}
      <aside className="lacquer relative overflow-hidden border border-border p-7 text-foreground lg:sticky lg:top-28">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
        <span className="seal absolute top-5 right-5 size-9 text-xs">会</span>
        <div className="relative">
          <label className="relative grid size-16 cursor-pointer place-items-center overflow-hidden rounded-full border border-hinoki/40 bg-secondary/40 font-serif text-2xl text-hinoki">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
            ) : (
              initial
            )}
            <input type="file" accept="image/*" className="absolute inset-0 cursor-pointer opacity-0" onChange={(event) => handleAvatar(event.target.files?.[0] ?? null)} />
          </label>
          <h2 className="mt-5 font-serif text-[1.55rem] leading-tight">Halo, {member.name.split(' ')[0]}</h2>
          <p className="mt-1 text-[0.72rem] tracking-[0.06em] text-foreground/50">@{member.username}</p>
          <p className="mt-0.5 text-[0.68rem] tracking-[0.14em] text-hinoki">{tier.name}</p>

          <dl className="mt-6 grid grid-cols-3 divide-x divide-border border-y border-border text-center">
            {[
              { term: t('points'), value: member.points },
              { term: t('stamps'), value: `${member.stamps}/9` },
              { term: t('tier'), value: tier.name.split(' ')[0] }
            ].map((item) => (
              <div key={item.term} className="px-1 py-4">
                <dt className="text-[0.5rem] tracking-[0.22em] text-foreground/45 uppercase">{item.term}</dt>
                <dd className="mt-1.5 font-roman text-[1.35rem] leading-none text-indigo">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5">
            <div className="flex justify-between text-[0.6rem] tracking-[0.12em] text-foreground/45 uppercase">
              <span>{tier.name}</span>
              <span>{tier.next ?? t('highestTier')}</span>
            </div>
            <div className="mt-2 h-[2px] w-full bg-foreground/12">
              <div className="h-full bg-gold transition-[width] duration-700" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-2 text-[0.66rem] text-foreground/45">
              {tier.next ? `${tier.max - member.points} ${t('pointsToNext')} ${tier.next}` : t('highestTier')}
            </p>
          </div>

          <p className="mt-5 text-[0.62rem] tracking-[0.1em] text-foreground/40">
            {t('memberSince')} · {member.joinedAt}
            <br />
            {member.code}
          </p>
        </div>
      </aside>

      <div>
        <div className="flex flex-wrap gap-6 border-b border-border" role="tablist" aria-label={t('title')}>
          {(
            [
              { id: 'profile', label: t('tabProfile'), icon: UserIcon },
              { id: 'security', label: t('tabSecurity'), icon: LockIcon },
              { id: 'membership', label: t('tabMembership'), icon: CheckIcon }
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                'relative -mb-px flex items-center gap-2 pb-3 text-[0.66rem] tracking-[0.2em] uppercase transition-colors',
                tab === item.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <item.icon className="size-3.5" />
              {item.label}
              <span
                className={cn(
                  'absolute inset-x-0 bottom-0 h-px origin-left bg-gold transition-transform duration-300',
                  tab === item.id ? 'scale-x-100' : 'scale-x-0'
                )}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="pt-7"
          >
            {tab === 'profile' && (
              <form
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  void saveProfile();
                }}
              >
                <p className="text-[0.82rem] leading-7 text-muted-foreground">{t('profileNote')}</p>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <Field id="acc-name" label={t('fullName')} value={form.name} onChange={(value) => set('name', value)} />
                  <Field id="acc-username" label={t('username')} value={form.username} onChange={(value) => set('username', value)} prefix="@" />
                  <Field id="acc-email" label={t('email')} value={form.email} onChange={() => undefined} disabled note={t('emailNote')} />
                  <Field id="acc-phone" label={t('phone')} value={form.phone} onChange={(value) => set('phone', value)} placeholder="+62" />
                  <Field id="acc-birthday" label={t('birthday')} value={form.birthday} onChange={(value) => set('birthday', value)} type="date" />
                  <Field id="acc-city" label={t('city')} value={form.city} onChange={(value) => set('city', value)} />
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="acc-address">{t('address')}</Label>
                    <Input id="acc-address" value={form.address} onChange={(event) => set('address', event.target.value)} />
                  </div>
                  <Field id="acc-allergies" label={t('allergies')} value={form.allergies} onChange={(value) => set('allergies', value)} />
                  <div className="space-y-1.5">
                    <Label htmlFor="acc-spice">{t('spice')}</Label>
                    <Select id="acc-spice" value={form.spice} onChange={(event) => set('spice', event.target.value as SpiceLevel)}>
                      <option value="mild">{t('spiceMild')}</option>
                      <option value="medium">{t('spiceMedium')}</option>
                      <option value="hot">{t('spiceHot')}</option>
                    </Select>
                  </div>
                </div>
                {profileError && <p className="mt-4 text-[0.72rem] text-destructive">{profileError}</p>}
                <Button type="submit" className="mt-7" disabled={busy}>
                  {t('save')}
                </Button>
              </form>
            )}

            {tab === 'security' && (
              <form
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  void savePassword();
                }}
                className="max-w-md"
              >
                <p className="text-[0.82rem] leading-7 text-muted-foreground">{t('securityNote')}</p>
                <div className="mt-6 space-y-4">
                  <Field
                    id="current-password"
                    label={t('currentPassword')}
                    value={passwords.current}
                    onChange={(value) => setPasswords((state) => ({ ...state, current: value }))}
                    type="password"
                    autoComplete="current-password"
                  />
                  <Field
                    id="next-password"
                    label={t('newPassword')}
                    value={passwords.next}
                    onChange={(value) => setPasswords((state) => ({ ...state, next: value }))}
                    type="password"
                    autoComplete="new-password"
                  />
                  <Field
                    id="confirm-new-password"
                    label={t('confirmNew')}
                    value={passwords.confirm}
                    onChange={(value) => setPasswords((state) => ({ ...state, confirm: value }))}
                    type="password"
                    autoComplete="new-password"
                  />
                </div>
                {passwordError && <p className="mt-4 text-[0.72rem] text-destructive">{passwordError}</p>}
                <Button type="submit" className="mt-6" disabled={busy}>
                  {t('changePassword')}
                </Button>
              </form>
            )}

            {tab === 'membership' && (
              <div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {TIERS.map((item, index) => {
                    const active = tier.name.startsWith(item.name.split(' ')[0]);
                    return (
                      <div
                        key={item.name}
                        className={cn(
                          'rounded-[0.35rem] border px-5 py-4 transition-colors',
                          active ? 'border-indigo/45 bg-indigo/[0.06]' : 'border-border bg-card'
                        )}
                      >
                        <span className="index-no">0{index + 1}</span>
                        <p className="mt-2 font-serif text-base">{item.name}</p>
                        <p className="mt-1 text-[0.66rem] tracking-[0.08em] text-muted-foreground">{item.range}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-8 flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-xl">{t('rewards')}</h3>
                  <span className="text-[0.62rem] tracking-[0.16em] text-muted-foreground uppercase">{member.points} {t('points')}</span>
                </div>
                <ul className="mt-4 divide-y divide-border border-y border-border">
                  {REWARDS.map((reward) => {
                    const canRedeem = member.points >= reward.points;
                    return (
                      <li key={reward.name} className="flex flex-wrap items-center gap-4 py-4">
                        <span className="min-w-0 flex-1 font-serif text-[0.98rem]">{reward.name}</span>
                        <span className="text-[0.7rem] tracking-[0.08em] text-muted-foreground">{reward.points} poin</span>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!canRedeem}
                          onClick={() => {
                            redeemPoints(reward.points);
                            toast.success(`${reward.name} — ${t('redeemed')}`);
                          }}
                        >
                          {canRedeem ? t('redeem') : t('notEnough')}
                        </Button>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-8 rounded-[0.35rem] border border-border bg-secondary/25 p-4">
                  <h3 className="font-serif text-lg">Sesi aktif (lokal)</h3>
                  <ul className="mt-2 space-y-2 text-sm">
                    {['Chrome · Jakarta', 'Safari · iPhone'].map((s) => (
                      <li key={s} className="flex justify-between">
                        <span>{s}</span>
                        <button className="text-vermilion text-xs" onClick={() => alert(`Sesi ${s} dicabut (lokal)`)}>Cabut</button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => {
                    const blob = new Blob([JSON.stringify(member, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'data-saya.json';
                    a.click();
                    URL.revokeObjectURL(url);
                  }}>Export data (PDP)</Button>
                  <Button variant="outline" size="sm" onClick={() => alert('Kredensial HRD dirotasi (lokal)')}>Rotasi kredensial HRD</Button>
                </div>

                <Button variant="ghost" className="mt-8 text-muted-foreground" onClick={signOut}>
                  <LogOutIcon className="size-4" /> {t('logout')}
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = 'text',
  prefix,
  note,
  placeholder,
  disabled,
  autoComplete
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  prefix?: string;
  note?: string;
  placeholder?: string;
  disabled?: boolean;
  autoComplete?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        {prefix && <span className="absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground">{prefix}</span>}
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          className={cn(prefix && 'pl-8', disabled && 'bg-secondary/40 text-muted-foreground')}
        />
      </div>
      {note && <p className="text-[0.64rem] leading-5 text-muted-foreground">{note}</p>}
    </div>
  );
}
