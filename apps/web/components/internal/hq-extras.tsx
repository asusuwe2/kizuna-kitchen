'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Btn, Field, Panel, Pill, SelectInput, Stat, Table, TextInput, money, timeID } from './kit';
import { useHq } from './ops-context';

/* -------------------------------- OWNER --------------------------------- */

export function OwnerConsolidation() {
  const { board } = useHq();
  if (!board) return null;
  const rows = [...board.consolidation].sort((a, b) => b.revenue - a.revenue);
  const totalRevenue = rows.reduce((sum, row) => sum + row.revenue, 0);
  const best = rows[0];
  const worst = rows[rows.length - 1];
  return (
    <Panel title="Konsolidasi semua outlet" subtitle="Bandingkan omzet, target, dan rating tiap outlet dalam satu tabel.">
      <div className="grid gap-2 sm:grid-cols-3">
        <Stat label="Total omzet" value={money(totalRevenue)} tone="gold" />
        <Stat label="Terbaik" value={best ? `${best.code} · ${best.achieve}%` : '-'} tone="matcha" />
        <Stat label="Perlu perhatian" value={worst ? `${worst.code} · ${worst.achieve}%` : '-'} tone="danger" />
      </div>
      <div className="mt-4">
        <Table
          head={['Outlet', 'Kota', 'Omzet', 'Target', 'Capaian', 'Rating', 'Manajer']}
          rows={rows.map((row) => [
            <Pill key="c" tone="gold">{row.code}</Pill>,
            row.city,
            money(row.revenue),
            money(row.target),
            <span key="a" className={row.achieve >= 100 ? 'text-matcha' : 'text-vermilion'}>
              {row.achieve}%
            </span>,
            row.rating,
            row.manager
          ])}
          empty="Belum ada data outlet."
        />
      </div>
    </Panel>
  );
}

export function OwnerTargets() {
  const { board, act } = useHq();
  const [draft, setDraft] = useState<Record<string, string>>({});
  if (!board) return null;
  return (
    <Panel title="Target KPI vs realisasi" subtitle="Isi target omzet per outlet. Capaian dihitung otomatis.">
      <Table
        head={['Outlet', 'Realisasi', 'Target', 'Capaian', 'Aksi']}
        rows={board.consolidation.map((row) => [
          `${row.code} · ${row.name}`,
          money(row.revenue),
          <TextInput
            key="t"
            type="number"
            value={draft[row.code] ?? String(row.target)}
            onChange={(event) => setDraft((prev) => ({ ...prev, [row.code]: event.target.value }))}
            className="h-7 w-32"
          />,
          <span key="a" className={row.achieve >= 100 ? 'text-matcha' : 'text-vermilion'}>
            {row.achieve}%
          </span>,
          <Btn key="b" size="xs" onClick={() => void act('owner.kpiTarget', { code: row.code, revenue: Number(draft[row.code] ?? row.target) })}>
            Simpan
          </Btn>
        ])}
        empty="Belum ada outlet."
      />
    </Panel>
  );
}

export function OwnerPoSignature() {
  const { board, act } = useHq();
  const pending = board?.poApprovals ?? [];
  return (
    <Panel title="PO besar butuh tanda tangan" subtitle="PO di atas Rp 10 juta menunggu persetujuan owner.">
      <Table
        head={['PO', 'Outlet', 'Nominal', 'Diajukan', 'Aksi']}
        rows={pending.map((row) => [
          <div key="t">
            <p className="font-medium">{row.title}</p>
            <p className="text-[0.62rem] text-muted-foreground">{row.detail}</p>
          </div>,
          row.outletCode,
          money(row.amount),
          timeID(row.at),
          <Btn key="b" size="xs" variant="gold" onClick={() => void act('owner.po.sign', { id: row.id })}>
            Tanda tangan
          </Btn>
        ])}
        empty="Tidak ada PO menunggu tanda tangan."
      />
    </Panel>
  );
}

export function OwnerCustomers() {
  const { board } = useHq();
  if (!board) return null;
  const customers = board.customers;
  return (
    <Panel title="Laporan pelanggan" subtitle="Retensi member, pelanggan kembali, dan nilai belanja.">
      <div className="grid gap-2 sm:grid-cols-4">
        <Stat label="Member" value={customers.members} />
        <Stat label="Pelanggan kembali" value={`${customers.repeatRate}%`} tone="matcha" />
        <Stat label="Churn" value={`${customers.churn}%`} tone="danger" />
        <Stat label="Rata-rata belanja" value={money(customers.avgSpend)} tone="gold" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Table
          head={['Kohort', 'Ukuran', 'Bulan 1', 'Bulan 2', 'Bulan 3']}
          rows={customers.cohorts.map((row) => [row.cohort, row.size, `${row.m1}%`, `${row.m2}%`, `${row.m3}%`])}
          empty="Belum ada data kohort."
        />
        <Table
          head={['Segmen', 'Member', 'Aturan']}
          rows={customers.segments.map((row) => [row.name, row.members, row.rule])}
          empty="Belum ada segmen."
        />
      </div>
    </Panel>
  );
}

export function OwnerPermissions() {
  const { board, act } = useHq();
  const [draft, setDraft] = useState<Record<string, string>>({});
  if (!board) return null;
  return (
    <Panel
      title="Izin per peran"
      subtitle="Pisahkan modul dengan koma. Izin ini menentukan menu staf dan aksi yang diizinkan API."
    >
      <p className="mb-2 text-[0.62rem] leading-relaxed text-muted-foreground">
        Nama yang dikenal: POS, Meja, Reservasi, KDS, Kasir, Inventory, PO, Supplier, Opname, Self-service, Jadwal, Ganti PIN,
        Dashboard, Laporan, Approval, Manajemen outlet, SDM, Menu, Outlet, Audit, Akses, Rekrutmen, Payroll, Kehadiran, Kontrak,
        Pelatihan, Kampanye, Promo, Konten, Ulasan, Audiens.
      </p>
      <div className="space-y-2">
        {board.rbac.map((row) => (
          <div key={row.role} className="grid items-end gap-2 rounded-xl border border-foreground/10 px-3 py-2 sm:grid-cols-[120px_1fr_auto]">
            <div>
              <p className="text-[0.74rem] font-medium capitalize">{row.role}</p>
              <p className="text-[0.66rem] text-muted-foreground">{row.modules.length} modul</p>
            </div>
            <Field label="Modul">
              <TextInput
                value={draft[row.role] ?? row.modules.join(', ')}
                onChange={(event) => setDraft((prev) => ({ ...prev, [row.role]: event.target.value }))}
              />
            </Field>
            <Btn
              size="xs"
              variant="outline"
              onClick={() =>
                void act('owner.permission.set', {
                  role: row.role,
                  modules: (draft[row.role] ?? row.modules.join(', '))
                    .split(',')
                    .map((item) => item.trim())
                    .filter(Boolean)
                })
              }
            >
              Simpan
            </Btn>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* --------------------------------- HRD ---------------------------------- */

interface AttendanceRec {
  id: string;
  employeeId: string;
  clockIn: string;
  clockOut: string | null;
  status: string;
  workMinutes: number | null;
}

export function HrdAttendance({ outletCode }: { outletCode: string }) {
  const [rows, setRows] = useState<AttendanceRec[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    api<AttendanceRec[]>(`/self-service/attendance/outlet/${outletCode}`)
      .then((data) => alive && setRows(data))
      .catch(() => alive && setError('Belum ada absensi tercatat hari ini.'));
    return () => {
      alive = false;
    };
  }, [outletCode]);

  const overtime = rows.reduce((sum, row) => sum + Math.max(0, (row.workMinutes ?? 0) - 480), 0);
  const late = rows.filter((row) => row.status === 'late').length;

  return (
    <Panel title="Absensi & lembur" subtitle="Rekap check-in, check-out, keterlambatan, dan jam lembur per outlet.">
      <div className="grid gap-2 sm:grid-cols-3">
        <Stat label="Hadir" value={rows.length} />
        <Stat label="Terlambat" value={late} tone="danger" />
        <Stat label="Lembur" value={`${Math.round(overtime / 60)} jam`} tone="gold" />
      </div>
      <div className="mt-3">
        <Table
          head={['Karyawan', 'Masuk', 'Keluar', 'Jam kerja', 'Status']}
          rows={rows.map((row) => [
            row.employeeId,
            timeID(row.clockIn),
            row.clockOut ? timeID(row.clockOut) : '-',
            row.workMinutes ? `${Math.floor(row.workMinutes / 60)}j ${row.workMinutes % 60}m` : '-',
            <Pill key="s" tone={row.status === 'late' ? 'danger' : row.status === 'present' ? 'matcha' : 'muted'}>{row.status}</Pill>
          ])}
          empty={error ?? 'Belum ada absensi hari ini.'}
        />
      </div>
    </Panel>
  );
}

export function HrdPayroll({ period }: { period: string }) {
  const { board, act } = useHq();
  if (!board) return null;
  const slips = board.payslips.filter((row) => row.period === period);
  const sent = slips.filter((row) => row.sentAt).length;
  const pph = slips.reduce((sum, row) => sum + (row.pph21 ?? 0), 0);
  const bpjs = slips.reduce((sum, row) => sum + (row.bpjs ?? 0), 0);
  return (
    <Panel
      title={`Slip gaji ${period}`}
      subtitle="Hitung PPh 21 dan BPJS, lalu kirim slip ke portal staf."
      actions={
        <div className="flex gap-2">
          <Btn size="xs" variant="outline" onClick={() => void act('hrd.payslip.tax', { period })}>
            Hitung pajak
          </Btn>
          <Btn size="xs" variant="gold" onClick={() => void act('hrd.payslip.send', { period })}>
            Kirim ke staf
          </Btn>
        </div>
      }
    >
      <div className="grid gap-2 sm:grid-cols-4">
        <Stat label="Slip" value={slips.length} />
        <Stat label="Terkirim" value={`${sent}/${slips.length}`} tone="matcha" />
        <Stat label="PPh 21" value={money(pph)} tone="danger" />
        <Stat label="BPJS" value={money(bpjs)} tone="gold" />
      </div>
      <div className="mt-3">
        <Table
          head={['Karyawan', 'Pokok', 'Lembur', 'PPh 21', 'BPJS', 'Net', 'Terkirim']}
          rows={slips.slice(0, 20).map((row) => [
            `${row.employeeName} · ${row.outletCode}`,
            money(row.base),
            money(row.overtime),
            money(row.pph21 ?? 0),
            money(row.bpjs ?? 0),
            money(row.net),
            row.sentAt ? timeID(row.sentAt) : <Pill key="s" tone="muted">belum</Pill>
          ])}
          empty="Belum ada slip. Klik Generate di tab Payroll."
        />
      </div>
    </Panel>
  );
}

export function HrdCareer() {
  const { board, act } = useHq();
  const [employeeId, setEmployeeId] = useState('');
  const [jabatan, setJabatan] = useState('');
  const [outletCode, setOutletCode] = useState('');
  const [doc, setDoc] = useState('');
  const [cert, setCert] = useState('');
  if (!board) return null;
  const employee = board.employees.find((row) => row.id === employeeId) ?? board.employees[0];
  const contract = board.contracts.find((row) => row.employeeId === employee?.id);

  return (
    <div className="space-y-4">
      <Panel title="Evaluasi, mutasi, dan promosi" subtitle="Catat evaluasi kinerja lalu pindahkan jabatan atau outlet karyawan.">
        <div className="grid gap-2 sm:grid-cols-4">
          <Field label="Karyawan">
            <SelectInput
              value={employee?.id ?? ''}
              onChange={(event) => {
                setEmployeeId(event.target.value);
                const row = board.employees.find((item) => item.id === event.target.value);
                setJabatan(row?.jabatan ?? '');
                setOutletCode(row?.outletCode ?? '');
              }}
            >
              {board.employees.slice(0, 60).map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name} · {row.jabatan}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Jabatan baru">
            <TextInput value={jabatan} onChange={(event) => setJabatan(event.target.value)} placeholder={employee?.jabatan} />
          </Field>
          <Field label="Outlet baru">
            <TextInput value={outletCode} onChange={(event) => setOutletCode(event.target.value)} placeholder={employee?.outletCode} />
          </Field>
          <div className="flex items-end gap-2">
            <Btn size="sm" variant="outline" onClick={() => employee && void act('hrd.review.add', { employeeId: employee.id, score: 80 })}>
              Catat evaluasi
            </Btn>
            <Btn size="sm" variant="gold" onClick={() => employee && void act('hrd.mutation', { employeeId: employee.id, jabatan, outletCode })}>
              Mutasi
            </Btn>
          </div>
        </div>
      </Panel>

      <Panel title="Dokumen kontrak & sertifikat" subtitle="Lampirkan nama dokumen kontrak dan catat sertifikasi baru beserta masa berlakunya.">
        <div className="grid gap-2 sm:grid-cols-4">
          <Field label="Kontrak karyawan">
            <TextInput value={doc} onChange={(event) => setDoc(event.target.value)} placeholder={contract?.doc ?? 'kontrak-2026.pdf'} />
          </Field>
          <div className="flex items-end">
            <Btn size="sm" variant="outline" disabled={!contract} onClick={() => contract && void act('hrd.contract.doc', { id: contract.id, doc })}>
              Lampirkan dokumen
            </Btn>
          </div>
          <Field label="Sertifikasi baru">
            <TextInput value={cert} onChange={(event) => setCert(event.target.value)} placeholder="Halal level 2" />
          </Field>
          <div className="flex items-end">
            <Btn size="sm" variant="gold" onClick={() => void act('hrd.certificate', { name: cert, category: 'Halal' })}>
              Catat sertifikat
            </Btn>
          </div>
        </div>
        <div className="mt-3">
          <Table
            head={['Karyawan', 'Sampai', 'Status', 'Dokumen']}
            rows={board.contracts.slice(0, 12).map((row) => [row.employeeName, row.until, <Pill key="s" tone={row.status === 'active' ? 'matcha' : 'danger'}>{row.status}</Pill>, row.doc ?? '-'])}
            empty="Belum ada kontrak."
          />
        </div>
      </Panel>
    </div>
  );
}
