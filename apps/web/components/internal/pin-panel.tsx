'use client';

import { useState } from 'react';
import { KeyRoundIcon, ShieldCheckIcon } from 'lucide-react';
import { ApiError, api } from '@/lib/api';
import { useStaff } from '@/stores/staff';
import { Btn, Field, Panel, Pill, TextInput } from './kit';

/** Layar karyawan untuk mengganti PIN login sendiri. */
export function PinPanel() {
  const staff = useStaff((state) => state.staff);
  const [currentPin, setCurrentPin] = useState('');
  const [nextPin, setNextPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  async function submit() {
    if (!/^\d{6}$/.test(currentPin)) {
      setResult({ tone: 'error', text: 'PIN lama harus 6 digit angka.' });
      return;
    }
    if (!/^\d{6}$/.test(nextPin)) {
      setResult({ tone: 'error', text: 'PIN baru harus 6 digit angka.' });
      return;
    }
    if (nextPin !== confirmPin) {
      setResult({ tone: 'error', text: 'Ulangi PIN baru dengan angka yang sama.' });
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const response = await api<{ message: string }>('/auth/pin/change', {
        method: 'POST',
        body: { currentPin, newPin: nextPin }
      });
      setResult({ tone: 'ok', text: response.message });
      setCurrentPin('');
      setNextPin('');
      setConfirmPin('');
    } catch (reason) {
      setResult({ tone: 'error', text: reason instanceof ApiError ? reason.message : 'Gagal mengganti PIN. Periksa koneksi API.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <Panel title="Ganti PIN saya" subtitle="Verifikasi PIN lama, lalu tentukan PIN baru 6 digit">
        <div className="space-y-3">
          <Field label="ID karyawan">
            <div className="rounded-lg border border-foreground/12 bg-foreground/[0.03] px-2.5 py-2 font-mono text-[0.72rem]">{staff?.sub ?? '—'}</div>
          </Field>
          <Field label="PIN lama" hint="PIN yang dipakai untuk masuk sekarang.">
            <TextInput
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoComplete="current-password"
              placeholder="······"
              value={currentPin}
              onChange={(event) => setCurrentPin(event.target.value.replace(/\D/g, ''))}
            />
          </Field>
          <Field label="PIN baru" hint="6 digit angka, jangan sama dengan PIN lama.">
            <TextInput
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoComplete="new-password"
              placeholder="······"
              value={nextPin}
              onChange={(event) => setNextPin(event.target.value.replace(/\D/g, ''))}
            />
          </Field>
          <Field label="Ulangi PIN baru">
            <TextInput
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoComplete="new-password"
              placeholder="······"
              value={confirmPin}
              onChange={(event) => setConfirmPin(event.target.value.replace(/\D/g, ''))}
            />
          </Field>

          {result && (
            <p
              role="status"
              className={
                result.tone === 'ok'
                  ? 'rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[0.68rem] leading-5 text-emerald-700'
                  : 'rounded-xl border border-vermilion/30 bg-vermilion/10 px-3 py-2 text-[0.68rem] leading-5 text-vermilion'
              }
            >
              {result.text}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <Btn variant="gold" disabled={busy} onClick={() => void submit()}>
              <KeyRoundIcon className="size-3.5" />
              {busy ? 'Menyimpan…' : 'Simpan PIN baru'}
            </Btn>
            <Btn
              variant="ghost"
              onClick={() => {
                setCurrentPin('');
                setNextPin('');
                setConfirmPin('');
                setResult(null);
              }}
            >
              Kosongkan
            </Btn>
          </div>
        </div>
      </Panel>

      <Panel title="Cara kerja" subtitle="Apa yang terjadi pada PIN Anda">
        <ul className="space-y-3 text-[0.7rem] leading-6">
          <li className="flex gap-2.5">
            <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-matcha" />
            <span>
              PIN baru hanya disimpan sebagai hash (acakan satu arah). Tidak ada yang bisa membaca PIN asli, termasuk HRD.
            </span>
          </li>
          <li className="flex gap-2.5">
            <KeyRoundIcon className="mt-0.5 size-4 shrink-0 text-gold" />
            <span>PIN lama wajib benar. Bila salah, permintaan ditolak dan PIN tidak berubah.</span>
          </li>
          <li className="flex gap-2.5">
            <Pill tone="danger">Penting</Pill>
            <span>Pakai PIN baru saat login berikutnya. Bila lupa PIN, minta reset ke HRD.</span>
          </li>
        </ul>
      </Panel>
    </div>
  );
}
