'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from '@/i18n/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { emailSchema, otpSchema } from '@kizuna/shared';
import { useSession, type Member } from '@/stores/session';
import { ApiError, api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { sakuraBurst } from '@/lib/sakura';
import { cn } from '@/lib/utils';

type Mode = 'signin' | 'signup';

function OtpInput({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  return (
    <div className="flex justify-between gap-2">
      {value.map((digit, index) => (
        <Input
          key={index}
          ref={(element) => {
            refs.current[index] = element;
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          aria-label={`Digit ${index + 1}`}
          value={digit}
          onChange={(event) => {
            const next = [...value];
            next[index] = event.target.value.replace(/\D/g, '').slice(0, 1);
            onChange(next);
            if (next[index] && index < value.length - 1) refs.current[index + 1]?.focus();
          }}
          onKeyDown={(event) => {
            if (event.key === 'Backspace' && !value[index] && index > 0) refs.current[index - 1]?.focus();
          }}
          onPaste={(event) => {
            event.preventDefault();
            const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6).split('');
            onChange(Array.from({ length: 6 }, (_, position) => digits[position] ?? ''));
            refs.current[Math.min(digits.length, 5)]?.focus();
          }}
          className="h-12 text-center font-serif text-lg"
        />
      ))}
    </div>
  );
}

export function LoginView() {
  const t = useTranslations('login');
  const router = useRouter();
  const locale = useLocale();
  const member = useSession((state) => state.member);
  const setMember = useSession((state) => state.setMember);

  const [mode, setMode] = useState<Mode>('signin');
  const [codeSent, setCodeSent] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));

  useEffect(() => setReady(true), []);

  useEffect(() => {
    api<{ google: boolean }>('/auth/oauth/providers')
      .then((config) => setGoogleEnabled(config.google))
      .catch(() => setGoogleEnabled(false));
  }, []);

  useEffect(() => {
    if (member) router.push('/account');
  }, [member, router]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('oauth') === 'error') toast.error(t('oauthError'));
  }, [t]);

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setCodeSent(false);
    setSentTo('');
    setOtp(Array(6).fill(''));
  }

  async function sendCode() {
    if (!emailSchema.safeParse(email).success) {
      setError(t('emailError'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api('/auth/customer/request-code', { method: 'POST', body: { email: email.trim() } });
      setSentTo(email.trim());
      setCodeSent(true);
      setOtp(Array(6).fill(''));
      toast.success(t('codeSent'));
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : t('networkError'));
    } finally {
      setBusy(false);
    }
  }

  async function startOAuth() {
    try {
      const { url } = await api<{ url: string }>(`/auth/oauth/google?locale=${locale}`);
      window.location.assign(url);
    } catch (reason) {
      toast.error(reason instanceof ApiError ? reason.message : t('oauthError'));
    }
  }

  async function submitSignin() {
    setBusy(true);
    setError(null);
    try {
      const { member: account } = await api<{ member: Member }>('/auth/customer/login', {
        method: 'POST',
        body: { identifier: identifier.trim(), password }
      });
      setMember(account);
      sakuraBurst(18);
      toast.success(`${t('welcome')}, ${account.name.split(' ')[0]}`);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : t('signinError'));
    } finally {
      setBusy(false);
    }
  }

  async function submitSignup() {
    if (!/^[a-zA-Z0-9._-]{3,20}$/.test(username.trim())) {
      setError(t('usernameError'));
      return;
    }
    if (!emailSchema.safeParse(email).success) {
      setError(t('emailError'));
      return;
    }
    if (password.length < 8) {
      setError(t('passwordError'));
      return;
    }
    if (password !== confirm) {
      setError(t('passwordMatch'));
      return;
    }
    if (!otpSchema.safeParse(otp.join('')).success) {
      setError(t('otpError'));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const { member: account } = await api<{ member: Member }>('/auth/customer/register', {
        method: 'POST',
        body: {
          name: username.trim(),
          username: username.trim(),
          email: email.trim(),
          password,
          code: otp.join('')
        }
      });
      setMember(account);
      sakuraBurst(26);
      toast.success(t('signupWelcome'));
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : t('networkError'));
    } finally {
      setBusy(false);
    }
  }

  /* The effect above hands a signed-in visitor to /account; avoid a form flash. */
  if (ready && member) return null;

  return (
    <div className="mx-auto grid max-w-[900px] overflow-hidden rounded-[0.6rem] border border-border bg-card shadow-[0_40px_100px_-60px_rgba(28,27,25,0.5)] lg:grid-cols-[0.78fr_1.22fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden rounded-none border-0 bg-[#161513] p-8 text-[#ece7dd] lg:flex">
        <Image src="/img/interior.jpg" alt="" fill priority sizes="(max-width: 1024px) 0px, 30vw" className="object-cover opacity-20 saturate-[0.5]" aria-hidden="true" />
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-[0.12] kk-decor" aria-hidden="true" />
        <div className="relative">
          <span className="seal size-9 text-sm">絆</span>
          <p className="mt-5 max-w-[15ch] font-serif text-[1.35rem] leading-[1.4] text-[#ece7dd]">{t('panelTitle')}</p>
        </div>
        <div className="relative">
          <div className="gold-rule w-12" aria-hidden="true" />
          <p className="mt-4 max-w-[24ch] text-[0.74rem] leading-6 text-[#ece7dd]/55">{t('panelBody')}</p>
          <ul className="mt-5 space-y-2.5 text-[0.72rem] text-[#ece7dd]/65">
            {[t('panelPoint1'), t('panelPoint2'), t('panelPoint3')].map((point) => (
              <li key={point} className="flex items-baseline gap-2.5">
                <span className="size-1 shrink-0 rounded-full bg-[#c9a27a]" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <p className="mt-7 font-roman text-[0.72rem] tracking-[0.2em] text-[#c9a27a]/80">A BOND THROUGH EVERY TASTE</p>
        </div>
      </aside>

      <div className="px-6 py-7 sm:px-9 sm:py-9">
        <p className="eyebrow text-[0.56rem]">{t('eyebrow')}</p>
        <h1 className="mt-3 font-serif text-[clamp(1.4rem,2.4vw,1.9rem)]">
          {mode === 'signin' ? t('title') : t('titleSignup')}
        </h1>
        <p className="mt-2 text-[0.78rem] leading-6 text-muted-foreground">{mode === 'signin' ? t('lead') : t('leadSignup')}</p>

        <div className="mt-6 flex gap-5 border-b border-border" role="tablist" aria-label={t('eyebrow')}>
          {(['signin', 'signup'] as const).map((item) => (
            <button
              key={item}
              role="tab"
              aria-selected={mode === item}
              onClick={() => switchMode(item)}
              className={cn(
                'relative -mb-px pb-2.5 text-[0.64rem] tracking-[0.2em] uppercase transition-colors',
                mode === item ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {item === 'signin' ? t('tabSignin') : t('tabSignup')}
              <span
                className={cn(
                  'absolute inset-x-0 bottom-0 h-px origin-left bg-primary transition-transform duration-500',
                  mode === item ? 'scale-x-100' : 'scale-x-0'
                )}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>

        {mode === 'signin' && (
          <form
            className="mt-5 space-y-4"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void submitSignin();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="identifier">{t('identifierLabel')}</Label>
              <Input
                id="identifier"
                autoComplete="username"
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  setError(null);
                }}
                placeholder={t('identifierPlaceholder')}
              />
            </div>
            <PasswordField
              id="password"
              label={t('passwordLabel')}
              placeholder={t('passwordPlaceholder')}
              value={password}
              onChange={setPassword}
              show={show}
              onToggle={() => setShow((value) => !value)}
              showLabel={t('showPassword')}
              hideLabel={t('hidePassword')}
            />
            {error && <p className="text-[0.7rem] text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={!ready || busy}>
              {busy ? t('signingIn') : t('submitSignin')}
            </Button>
            <div className="flex items-center gap-3 text-[0.58rem] tracking-[0.2em] text-muted-foreground uppercase">
              <span className="h-px flex-1 bg-border" aria-hidden="true" /> {t('or')} <span className="h-px flex-1 bg-border" aria-hidden="true" />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              disabled={!ready || busy || !googleEnabled}
              onClick={() => void startOAuth()}
            >
              {t('googleButton')}
            </Button>
            {!googleEnabled && <p className="text-[0.64rem] leading-5 text-muted-foreground">{t('googleUnavailable')}</p>}
            <p className="text-[0.64rem] leading-5 text-muted-foreground">{t('terms')}</p>
          </form>
        )}

{mode === 'signup' && (
          <form
            className="mt-5 space-y-4"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void submitSignup();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="username">{t('usernameLabel')}</Label>
                <Input
                  id="username"
                  autoComplete="username"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    setError(null);
                  }}
                  placeholder={t('usernamePlaceholder')}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="signup-email">{t('emailLabel')}</Label>
                <Input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    const next = event.target.value;
                    setEmail(next);
                    setError(null);
                    if (!codeSent || !sentTo) return;
                    if (next.trim().toLowerCase() !== sentTo.trim().toLowerCase()) {
                      setCodeSent(false);
                      setOtp(Array(6).fill(''));
                    }
                  }}
                  placeholder="nama@email.com"
                />
              </div>
            </div>
            <div className="rounded-[0.3rem] border border-border bg-secondary/30 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[0.66rem] leading-5 text-muted-foreground">
                  {codeSent ? `${t('otpHint')} ${email}` : sentTo ? t('emailChanged') : t('emailHint')}
                </p>
                <Button type="button" variant="outline" size="sm" disabled={!ready || busy} onClick={sendCode}>
                  {codeSent ? t('resend') : t('sendCode')}
                </Button>
              </div>
              {codeSent && (
                <div className="mt-3 space-y-2">
                  <Label>{t('otpLabel')}</Label>
                  <OtpInput value={otp} onChange={setOtp} />
                  <p className="text-[0.62rem] leading-5 text-muted-foreground">{t('resendHint')}</p>
                </div>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <PasswordField
                id="new-password"
                label={t('passwordLabel')}
                placeholder={t('passwordPlaceholder')}
                value={password}
                onChange={setPassword}
                show={show}
                onToggle={() => setShow((value) => !value)}
                showLabel={t('showPassword')}
                hideLabel={t('hidePassword')}
                autoComplete="new-password"
              />
              <PasswordField
                id="confirm-password"
                label={t('confirmLabel')}
                placeholder={t('passwordPlaceholder')}
                value={confirm}
                onChange={setConfirm}
                show={show}
                onToggle={() => setShow((value) => !value)}
                showLabel={t('showPassword')}
                hideLabel={t('hidePassword')}
                autoComplete="new-password"
              />
            </div>
            {error && <p className="text-[0.7rem] text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={!ready || busy || !codeSent}>
              {busy ? t('creating') : t('submitSignup')}
            </Button>
            <p className="text-[0.64rem] leading-5 text-muted-foreground">{t('terms')}</p>
          </form>
        )}

      </div>
    </div>
  );
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  show,
  onToggle,
  showLabel,
  hideLabel,
  autoComplete = 'current-password'
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  onToggle: () => void;
  showLabel: string;
  hideLabel: string;
  autoComplete?: 'current-password' | 'new-password';
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="pr-11"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? hideLabel : showLabel}
          className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-gold"
        >
          {show ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
        </button>
      </div>
    </div>
  );
}
