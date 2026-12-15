'use client';

import { useEffect, useMemo, useState } from 'react';
import { BellIcon, IdCardIcon, PrinterIcon, WalletIcon } from 'lucide-react';
import { useStaff } from '@/stores/staff';
import type { OutletBoard, StaffMember } from './types';
import { useContext } from 'react';
import { OutletOpsContext, HqContext } from './ops-context';
import { api } from '@/lib/api';
import { Btn, Empty, Panel, Pill, Stat, Table, money, printHtml } from './kit';

interface MySlip {
  id: string;
  period: string;
  outletCode: string;
  baseSalary: number;
  allowances: number;
  overtime: number;
  bonus: number;
  deductions: number;
  pph21: number;
  bpjs: number;
  netPay: number;
  sentAt: string | null;
  source: 'hrd' | 'self-service';
}

function qrPattern(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % 1_000_003;
  return Array.from({ length: 121 }, (_, index) => {
    hash = (hash * 1103515245 + 12345 + index * 7) % 2_147_483_647;
    const row = Math.floor(index / 11);
    const col = index % 11;
    const finder = (row < 3 && col < 3) || (row < 3 && col > 7) || (row > 7 && col < 3);
    return finder || hash % 3 === 0;
  });
}

export function SelfExtras({ scheduleOnly = false }: { scheduleOnly?: boolean }) {
  const outletCtx = useContext(OutletOpsContext);
  const hqCtx = useContext(HqContext);
  const staff = useStaff((state) => state.staff);
  const isHq = Boolean(hqCtx && !outletCtx);
  const board = (outletCtx?.board ?? (hqCtx?.board
    ? ({ staff: hqCtx.board.employees, schedule: [], announcements: [], notifications: [] } as unknown as OutletBoard)
    : null)) as OutletBoard | null;
  const error = outletCtx?.error ?? hqCtx?.error ?? null;
  const reload = outletCtx?.reload ?? hqCtx?.reload ?? (async () => {});
  const act = outletCtx?.act ?? hqCtx?.act ?? (async () => null);

  const person = useMemo(() => {
    const found = board?.staff.find((row) => row.id === staff?.sub);
    if (found) return found;
    if (isHq && staff) {
      return {
        id: staff.sub,
        name: staff.staffLabel ?? staff.sub,
        jabatan: staff.role,
        role: staff.role,
        outletCode: staff.outletCode,
        status: 'active',
        joinedAt: '-',
        phone: '',
        shift: '-',
        baseSalary: 0
      } as StaffMember;
    }
    return board?.staff[0];
  }, [board, staff, isHq]);
  const schedule = useMemo(() => board?.schedule.filter((row) => row.employeeId === person?.id) ?? [], [board, person?.id]);
  const pattern = useMemo(() => qrPattern(person?.id ?? 'KZ'), [person?.id]);
  const [slips, setSlips] = useState<MySlip[]>([]);

  useEffect(() => {
    let alive = true;
    api<MySlip[]>('/self-service/payroll/me')
      .then((rows) => alive && setSlips(rows))
      .catch(() => alive && setSlips([]));
    return () => {
      alive = false;
    };
  }, [person?.id]);

  if (!board) {
    if (error) {
      return (
        <div className="space-y-3">
          <Empty title="Gagal memuat data karyawan" body={error} />
          <div className="flex justify-center">
            <Btn variant="gold" onClick={() => void reload()}>Coba lagi</Btn>
          </div>
        </div>
      );
    }
    return <Empty title="Memuat data karyawan…" />;
  }
  if (!person) return <Empty title="Memuat data karyawan…" />;

  const latest = slips[0];
  const net = latest?.netPay ?? person.baseSalary + 450_000 - 180_000;

  function printCard() {
    printHtml(
      `ID ${person?.id ?? ''}`,
      `<h1>KIZUNA KITCHEN</h1><small>Kartu karyawan · ${person?.outletCode ?? ''}</small>
      <div style="margin-top:16px;border:1px solid #ddd;border-radius:12px;padding:16px">
        <p style="font-size:18px;margin:0">${person?.name ?? ''}</p>
        <p style="margin:4px 0;color:#666;font-size:12px">${person?.jabatan ?? ''} · ${person?.id ?? ''}</p>
        <p style="margin:4px 0;font-size:12px">Bergabung ${person?.joinedAt ?? ''} · Shift ${person?.shift ?? ''}</p>
        <p style="margin-top:10px;font-family:monospace;font-size:10px">QR CHECK-IN · ${person?.id ?? ''}</p>
      </div>`
    );
  }

  function printSlip(slip?: MySlip) {
    const row = slip ?? latest;
    if (!row) return;
    printHtml(
      `Slip ${person?.name ?? ''} ${row.period}`,
      `<h1>SLIP GAJI</h1><small>${person?.name ?? ''} · ${person?.id ?? ''}<br/>${row.outletCode} · ${row.period}${row.sentAt ? ` · dikirim ${new Date(row.sentAt).toLocaleDateString('id-ID')}` : ''}</small>
      <table>
        <tr><td>Gaji pokok</td><td style="text-align:right">${money(row.baseSalary)}</td></tr>
        <tr><td>Tunjangan</td><td style="text-align:right">${money(row.allowances)}</td></tr>
        <tr><td>Lembur</td><td style="text-align:right">${money(row.overtime)}</td></tr>
        <tr><td>Bonus</td><td style="text-align:right">${money(row.bonus)}</td></tr>
        <tr><td>Potongan lain</td><td style="text-align:right">−${money(row.deductions)}</td></tr>
        <tr><td>PPh 21</td><td style="text-align:right">−${money(row.pph21)}</td></tr>
        <tr><td>BPJS</td><td style="text-align:right">−${money(row.bpjs)}</td></tr>
        <tr><td class="total">Diterima</td><td class="total" style="text-align:right">${money(row.netPay)}</td></tr>
      </table>
      <p style="font-size:11px">Slip digital dari HRD · hubungi HRD untuk koreksi.</p>`
    );
  }

  if (scheduleOnly) {
    return (
      <Panel title="Jadwal saya" subtitle={`${person.name} · ${person.jabatan} · shift ${person.shift}`} actions={<Btn variant="outline" onClick={printCard}><PrinterIcon className="size-3.5" /> Kartu ID</Btn>}>
        <Table
          head={['Tanggal', 'Shift', 'Jam', 'Status']}
          rows={schedule.map((row) => [
            new Date(row.date).toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'short' }),
            row.shift,
            row.shift === 'pagi' ? '08.00–16.00' : row.shift === 'siang' ? '12.00–22.00' : '15.00–22.30',
            <Pill key="s" tone={row.published ? 'matcha' : 'gold'}>{row.published ? 'published' : 'draft'}</Pill>
          ])}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Btn variant="outline" onClick={() => void act('schedule.swap', { detail: `${person.name} meminta tukar shift` })}>Ajukan tukar shift</Btn>
          <p className="self-center text-[0.62rem] text-muted-foreground">Pengajuan masuk ke approval manajer.</p>
        </div>
      </Panel>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-3">
        <Stat label="Poin Kizuna" value={`${person.id}`.includes('KSR') ? '1.240' : '860'} note="Dari transaksi & misi" tone="gold" />
        <Stat label="Kehadiran bulan ini" value="22 hari" note="2 izin · 0 alpha" tone="matcha" />
        <Stat label="Gaji bersih terakhir" value={money(net)} note={latest ? `Periode ${latest.period} · dikirim HRD` : 'Belum ada slip dari HRD'} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Panel title="Kartu karyawan" subtitle="Untuk check-in, absensi, dan akses outlet">
          <div className="rounded-2xl border border-gold/40 bg-[linear-gradient(150deg,#1b1229_0%,#120b1b_55%,#1d1020_100%)] p-4 text-foreground">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-serif text-base">{person.name}</p>
                <p className="text-[0.6rem] tracking-[0.14em] text-gold uppercase">{person.jabatan} · {person.outletCode}</p>
                <p className="mt-1 font-mono text-[0.62rem] text-foreground/60">{person.id}</p>
              </div>
              <span className="seal size-8 text-[0.58rem]">絆</span>
            </div>
            <div className="mt-4 grid w-24 grid-cols-11 gap-[1px] rounded bg-white p-1">
              {pattern.map((filled, index) => (
                <span key={index} className={filled ? 'aspect-square bg-black' : 'aspect-square bg-white'} />
              ))}
            </div>
            <p className="mt-2 text-[0.52rem] text-foreground/45">QR check-in (demo) · berlaku selama aktif</p>
          </div>
          <div className="mt-3 flex gap-2">
            <Btn variant="outline" onClick={printCard}><IdCardIcon className="size-3.5" /> Cetak kartu</Btn>
            <Btn variant="outline" disabled={!latest} onClick={() => printSlip()}><WalletIcon className="size-3.5" /> Slip gaji</Btn>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Jadwal saya" subtitle="Minggu ini · perubahan dari manajer">
            <Table
              head={['Tanggal', 'Shift', 'Jam']}
              rows={schedule.map((row) => [
                new Date(row.date).toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'short' }),
                row.shift,
                row.shift === 'pagi' ? '08.00–16.00' : row.shift === 'siang' ? '12.00–22.00' : '15.00–22.30'
              ])}
            />
          </Panel>

          <Panel title="Slip gaji saya" subtitle="Slip yang dihitung dan dikirim HRD dalam periode tertentu.">
            <Table
              head={['Periode', 'Pokok', 'Lembur', 'PPh 21', 'BPJS', 'Diterima', 'Dikirim', '']}
              rows={slips.map((row) => [
                row.period,
                money(row.baseSalary),
                money(row.overtime),
                money(row.pph21),
                money(row.bpjs),
                money(row.netPay),
                row.sentAt ? new Date(row.sentAt).toLocaleDateString('id-ID') : <Pill key="s" tone="muted">belum</Pill>,
                <Btn key="p" size="xs" variant="outline" onClick={() => printSlip(row)}>Cetak</Btn>
              ])}
              empty="Belum ada slip. HRD akan mengirim slip setelah payroll periode ini difinalisasi."
            />
          </Panel>

          <Panel title="Pengumuman outlet" subtitle="Dari manajer, HRD, dan marketing">
            <ul className="space-y-2">
              {board.announcements.slice(0, 4).map((row) => (
                <li key={row.id} className="rounded-xl border border-foreground/10 px-3 py-2">
                  <p className="text-[0.74rem] font-medium">{row.title}</p>
                  <p className="mt-0.5 text-[0.66rem] text-muted-foreground">{row.body}</p>
                  <p className="mt-1 text-[0.56rem] text-gold">{row.by} · {new Date(row.at).toLocaleDateString('id-ID')}</p>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel
            title="Notifikasi"
            subtitle={`${board.notifications.filter((row) => !row.read).length} belum dibaca`}
            actions={<Btn variant="ghost" onClick={() => void act('notif.readAll')}><BellIcon className="size-3.5" /> Tandai semua</Btn>}
          >
            <ul className="space-y-1.5">
              {board.notifications.slice(0, 5).map((row) => (
                <li key={row.id} className="flex items-start justify-between gap-2 border-b border-foreground/[0.06] py-1.5 text-[0.68rem] last:border-0">
                  <span>
                    <span className={row.read ? 'text-muted-foreground' : 'font-medium'}>{row.title}</span>
                    <span className="block text-[0.6rem] text-muted-foreground">{row.body}</span>
                  </span>
                  {!row.read && (
                    <Btn size="xs" variant="ghost" onClick={() => void act('notif.read', { id: row.id })}>Baca</Btn>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
