'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { newsletterSchema } from '@kizuna/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { sakuraBurst } from '@/lib/sakura';
import { api, ApiError } from '@/lib/api';

export function NewsletterForm() {
  const t = useTranslations('home');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="mt-6"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const parsed = newsletterSchema.safeParse({ email: data.get('email') });
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message ?? 'Email tidak valid');
          return;
        }
        setBusy(true);
        setError(null);
        try {
          await api('/newsletter', { method: 'POST', body: parsed.data });
          toast.success('Terima kasih! Email Anda sudah terdaftar.');
          sakuraBurst(8);
          form.reset();
        } catch (reason) {
          setError(reason instanceof ApiError ? reason.message : 'Gagal mendaftar. Coba lagi.');
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="flex flex-wrap gap-2">
        <Input
          type="email"
          name="email"
          aria-label="Email"
          placeholder={t('newsletterPlaceholder')}
          aria-invalid={Boolean(error)}
          className="min-w-[220px] flex-1"
        />
        <Button type="submit" disabled={busy}>{t('newsletterCta')}</Button>
      </div>
      <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
        {error ?? 'Kami tidak mengirim spam. Berhenti berlangganan kapan saja.'}
      </p>
    </form>
  );
}
