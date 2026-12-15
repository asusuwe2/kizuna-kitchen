'use client';

import { useMemo, useState } from 'react';
import { BadgeCheckIcon, CalendarPlusIcon, DownloadIcon, FileWarningIcon, PlusIcon, UserPlusIcon, WalletIcon } from 'lucide-react';
import { useHq } from './ops-context';
import { Btn, Bar, Empty, Field, Modal, Panel, Pill, SelectInput, Stat, Table, Tabs, TextArea, TextInput, downloadCsv, money } from './kit';
import { HrdAttendance, HrdCareer, HrdPayroll } from './hq-extras';
import { cn } from '@/lib/utils';

type Tab = 'overview' | 'recruitment' | 'employees' | 'payroll' | 'development' | 'warnings' | 'attendance' | 'payslip' | 'career';

const STAGES = ['applied', 'screening', 'interview', 'offer', 'hired', 'rejected'];

const STAFF_ROLES = [
  { role: 'waiter', label: 'Waiter', prefix: 'WTR' },
  { role: 'kasir', label: 'Kasir', prefix: 'KSR' },
  { role: 'chef', label: 'Chef', prefix: 'CHF' },
  { role: 'inventory', label: 'Inventory', prefix: 'INV' },
  { role: 'manajer', label: 'Manajer', prefix: 'MGR' },
  { role: 'finance', label: 'Finance', prefix: 'FIN' }
] as const;

export function HrdPanel() {
  const { board, error, reload, act } = useHq();
  const [tab, setTab] = useState<Tab>('overview');
  const [employeeQuery, setEmployeeQuery] = useState('');
  const [outletFilter, setOutletFilter] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [employeeName, setEmployeeName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [employeeRole, setEmployeeRole] = useState('waiter');
  const [employeeOutlet, setEmployeeOutlet] = useState('KZ-GI');
  const [employeeSalary, setEmployeeSalary] = useState(5_200_000);
  const [employeePin, setEmployeePin] = useState('123456');
  const [notice, setNotice] = useState<string | null>(null);
  const [attendanceOutlet, setAttendanceOutlet] = useState('KZ-GI');
  const [applicantOpen, setApplicantOpen] = useState(false);
  const [applicantName, setApplicantName] = useState('');
  const [applicantRole, setApplicantRole] = useState('Waiter');
  const [applicantOutlet, setApplicantOutlet] = useState('KZ-GI');
  const [jobOpen, setJobOpen] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobOutlet, setJobOutlet] = useState('KZ-GI');
  const [jobQuota, setJobQuota] = useState(2);
  const [interviewOpen, setInterviewOpen] = useState(false);
  const [interviewApplicant, setInterviewApplicant] = useState('');
  const [interviewAt, setInterviewAt] = useState('');
  const [interviewMode, setInterviewMode] = useState<'onsite' | 'online'>('onsite');
  const [payrollPeriod, setPayrollPeriod] = useState(new Date().toISOString().slice(0, 7));
  const [warningOpen, setWarningOpen] = useState(false);
  const [warningEmployee, setWarningEmployee] = useState('');
  const [warningType, setWarningType] = useState('SP1');
  const [warningNote, setWarningNote] = useState('');
  const [editEmployee, setEditEmployee] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; outletCode: string } | null>(null);
  const [editSalary, setEditSalary] = useState(0);
  const [editJabatan, setEditJabatan] = useState('');

  const employees = useMemo(() => {
    if (!board) return [];
    return board.employees.filter((row) => {
      const matchesOutlet = outletFilter === 'all' || row.outletCode === outletFilter;
      const matchesQuery = `${row.name} ${row.id} ${row.jabatan} ${row.outletCode}`.toLowerCase().includes(employeeQuery.toLowerCase());
      return matchesOutlet && matchesQuery;
    });
  }, [board, employeeQuery, outletFilter]);

  const roleMeta = STAFF_ROLES.find((item) => item.role === employeeRole) ?? STAFF_ROLES[0];
  const suggestedId = useMemo(() => {
    const short = employeeOutlet.replace('KZ-', '');
    const used = new Set((board?.employees ?? []).map((row) => row.id));
    let next = 1;
    while (used.has(`KZ-${short}-${roleMeta.prefix}${String(next).padStart(2, '0')}`)) next += 1;
    return `KZ-${short}-${roleMeta.prefix}${String(next).padStart(2, '0')}`;
  }, [board, employeeOutlet, roleMeta.prefix]);

  if (!board) {
    if (error) {
      return (
        <div className="space-y-3">
          <Empty title="Gagal memuat konsol HRD" body={error} />
          <div className="flex justify-center">
            <Btn variant="gold" onClick={() => void reload()}>Coba lagi</Btn>
          </div>
        </div>
      );
    }
    return <Empty title="Memuat konsol HRD…" />;
  }

  const pipeline = STAGES.map((stage) => ({ stage, rows: board.applicants.filter((row) => row.stage === stage) }));
  const active = board.employees.filter((row) => row.status === 'active');
  const expiring = board.contracts.filter((row) => row.status === 'expiring');
  const payrollNet = board.payslips.filter((row) => row.period === payrollPeriod).reduce((sum, row) => sum + row.net, 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Karyawan aktif" value={active.length} note={`${board.employees.length} total terdaftar`} tone="matcha" />
        <Stat label="Kandidat pipeline" value={board.applicants.filter((row) => !['hired', 'rejected'].includes(row.stage)).length} note={`${board.jobs.filter((row) => row.active).length} lowongan aktif`} />
        <Stat label="Payroll net" value={money(board.totals.payrollNet)} note={`${board.payslips.filter((row) => row.status === 'draft').length} slip draft`} tone="gold" />
        <Stat label="Kontrak segera habis" value={expiring.length} note="≤ 60 hari" tone={expiring.length ? 'danger' : 'matcha'} />
      </div>

      <Tabs
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'recruitment', label: 'Rekrutmen', badge: board.applicants.length },
          { id: 'employees', label: 'Karyawan', badge: active.length },
          { id: 'payroll', label: 'Payroll' },
          { id: 'development', label: 'Training & kontrak', badge: expiring.length },
          { id: 'warnings', label: 'Disiplin', badge: board.warnings.length },
          { id: 'attendance', label: 'Absensi & lembur' },
          { id: 'payslip', label: 'Pajak & slip' },
          { id: 'career', label: 'Evaluasi & dokumen' }
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'attendance' && (
        <div className="space-y-3">
          <div className="max-w-56">
            <Field label="Outlet">
              <SelectInput value={attendanceOutlet} onChange={(event) => setAttendanceOutlet(event.target.value)}>
                {board.outletSettings.map((row) => (
                  <option key={row.code} value={row.code}>
                    {row.code} · {row.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <HrdAttendance outletCode={attendanceOutlet} />
        </div>
      )}
      {tab === 'payslip' && <HrdPayroll period={payrollPeriod} />}
      {tab === 'career' && <HrdCareer />}

      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <Panel title="Sebaran karyawan" subtitle="Per outlet · status aktif">
              <div className="space-y-1.5">
                {[...new Set(active.map((row) => row.outletCode))].slice(0, 8).map((code) => {
                  const total = active.filter((row) => row.outletCode === code).length;
                  return (
                    <div key={code} className="flex items-center gap-3 text-[0.68rem]">
                      <span className="w-16 font-mono text-[0.66rem] text-muted-foreground">{code}</span>
                      <Bar value={total} max={Math.max(...active.map((row) => active.filter((item) => item.outletCode === row.outletCode).length), 1)} tone="gold" />
                      <span className="w-8 text-right">{total}</span>
                    </div>
                  );
                })}
              </div>
            </Panel>
            <Panel title="Kontrak akan berakhir" subtitle="Segera ajukan perpanjangan">
              {expiring.length === 0 ? <Empty title="Semua kontrak aman" /> : (
                <ul className="space-y-1.5">
                  {expiring.slice(0, 5).map((row) => (
                    <li key={row.id} className="flex items-center justify-between gap-2 text-[0.68rem]">
                      <span>{row.employeeName}<span className="block text-[0.62rem] text-muted-foreground">{row.outletCode} · s.d. {row.until}</span></span>
                      <Btn size="xs" variant="outline" onClick={() => void act('hrd.contract.renew', { id: row.id, until: new Date(Date.now() + 365 * 86_400_000).toISOString().slice(0, 10) })}>Perpanjang</Btn>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
          <Panel title="Aksi cepat" subtitle="Alur HRD harian">
            <div className="flex flex-wrap gap-2">
              <Btn variant="gold" onClick={() => setAddOpen(true)}><UserPlusIcon className="size-3.5" /> Karyawan baru</Btn>
              <Btn variant="outline" onClick={() => setApplicantOpen(true)}><PlusIcon className="size-3.5" /> Tambah pelamar</Btn>
              <Btn variant="outline" onClick={() => setJobOpen(true)}>Buat lowongan</Btn>
              <Btn variant="outline" onClick={() => setInterviewOpen(true)}><CalendarPlusIcon className="size-3.5" /> Jadwalkan interview</Btn>
              <Btn variant="outline" onClick={() => void act('hrd.payroll.generate', { period: payrollPeriod })}><WalletIcon className="size-3.5" /> Generate payroll</Btn>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div><p className="text-[0.64rem] text-muted-foreground uppercase">Interview minggu ini</p><p className="text-[0.74rem]">{board.interviews.length} sesi</p></div>
              <div><p className="text-[0.64rem] text-muted-foreground uppercase">Training selesai</p><p className="text-[0.74rem]">{board.trainings.filter((row) => row.done).length}/{board.trainings.length}</p></div>
              <div><p className="text-[0.64rem] text-muted-foreground uppercase">Surat peringatan</p><p className="text-[0.74rem]">{board.warnings.length} tercatat</p></div>
            </div>
          </Panel>
        </div>
      )}

      {tab === 'recruitment' && (
        <div className="space-y-4">
          <Panel
            title="Pipeline rekrutmen"
            subtitle="Klik tahap untuk memindahkan kandidat"
            actions={<><Btn variant="outline" onClick={() => setJobOpen(true)}>Buat lowongan</Btn><Btn variant="gold" onClick={() => setApplicantOpen(true)}><PlusIcon className="size-3.5" /> Pelamar</Btn></>}
          >
            <div className="grid gap-2 overflow-x-auto sm:grid-cols-3 lg:grid-cols-6">
              {pipeline.map((column) => (
                <div key={column.stage} className="min-w-[150px] rounded-xl border border-foreground/10 bg-card/40 p-2">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[0.64rem] tracking-[0.1em] text-muted-foreground uppercase">{column.stage}</p>
                    <span className="text-[0.64rem] text-gold">{column.rows.length}</span>
                  </div>
                  <ul className="space-y-1.5">
                    {column.rows.map((row) => (
                      <li key={row.id} className="rounded-lg border border-foreground/10 bg-background/50 p-2 text-[0.66rem]">
                        <p className="font-medium">{row.name}</p>
                        <p className="text-[0.62rem] text-muted-foreground">{row.role} · {row.outletCode}</p>
                        <select
                          value={row.stage}
                          onChange={(event) => void act('hrd.applicant.stage', { id: row.id, stage: event.target.value })}
                          className="mt-1 h-6 w-full rounded border border-foreground/12 bg-background px-1 text-[0.62rem]"
                          aria-label={`Tahap ${row.name}`}
                        >
                          {STAGES.map((stage) => <option key={stage} value={stage}>{stage}</option>)}
                        </select>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Panel>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Lowongan" subtitle="Aktif/nonaktif dan kuota">
              <Table
                head={['Posisi', 'Outlet', 'Kuota', 'Pelamar', 'Status']}
                rows={board.jobs.map((row) => [
                  row.title,
                  row.outletCode,
                  row.quota,
                  row.applicants,
                  <Btn key="t" size="xs" variant={row.active ? 'matcha' : 'outline'} onClick={() => void act('hrd.job.toggle', { id: row.id })}>{row.active ? 'aktif' : 'tutup'}</Btn>
                ])}
              />
            </Panel>
            <Panel title="Jadwal interview" subtitle="Onsite / online">
              <Table
                head={['Kandidat', 'Waktu', 'Mode', 'Pewawancara']}
                rows={board.interviews.map((row) => [row.applicantName, new Date(row.at).toLocaleString('id-ID'), <Pill key="m" tone={row.mode === 'online' ? 'lilac' : 'gold'}>{row.mode}</Pill>, row.interviewer])}
              />
              <Btn variant="outline" className="mt-2" onClick={() => setInterviewOpen(true)}>Jadwalkan interview</Btn>
            </Panel>
          </div>
        </div>
      )}

      {tab === 'employees' && (
        <Panel
          title="Database karyawan"
          subtitle={`${employees.length} dari ${board.employees.length} karyawan`}
          actions={
            <>
              <TextInput value={employeeQuery} onChange={(event) => setEmployeeQuery(event.target.value)} placeholder="Cari nama / ID" className="h-8 w-44" />
              <SelectInput value={outletFilter} onChange={(event) => setOutletFilter(event.target.value)} className="h-8 w-32">
                <option value="all">Semua outlet</option>
                {[...new Set(board.employees.map((row) => row.outletCode))].map((code) => <option key={code}>{code}</option>)}
              </SelectInput>
              <Btn variant="gold" onClick={() => setAddOpen(true)}><UserPlusIcon className="size-3.5" /> Tambah</Btn>
            </>
          }
        >
          {notice && (
            <div className="mb-3 flex items-start justify-between gap-2 rounded-xl border border-matcha/25 bg-matcha/5 px-3 py-2 text-[0.66rem] leading-5">
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice(null)} className="text-muted-foreground hover:text-foreground" aria-label="Tutup pemberitahuan">×</button>
            </div>
          )}
          <Table
            head={['Nama', 'ID', 'Jabatan', 'Outlet', 'Gaji pokok', 'Status', 'Aksi']}
            rows={employees.map((row) => [
              <span key="n" className="font-medium">{row.name}<span className="block text-[0.62rem] text-muted-foreground">{row.joinedAt} · {row.phone}</span></span>,
              <span key="i" className="font-mono text-[0.62rem]">{row.id}</span>,
              row.jabatan,
              row.outletCode,
              money(row.baseSalary),
              <Pill key="s" tone={row.status === 'active' ? 'matcha' : 'danger'}>{row.status}</Pill>,
              <div key="a" className="flex gap-1">
                <Btn size="xs" variant="outline" onClick={() => { setEditEmployee(row.id); setEditSalary(row.baseSalary); setEditJabatan(row.jabatan); }}>Edit</Btn>
                <Btn size="xs" variant="outline" onClick={() => void act('hrd.pin.reset', { id: row.id }).then((message) => message && setNotice(message))}>Reset PIN</Btn>
                {row.status === 'active' && <Btn size="xs" variant="danger" onClick={() => void act('hrd.employee.offboard', { id: row.id })}>Offboard</Btn>}
                <Btn size="xs" variant="danger" onClick={() => setDeleteTarget({ id: row.id, name: row.name, outletCode: row.outletCode })}>Hapus</Btn>
              </div>
            ])}
          />
        </Panel>
      )}

      {tab === 'payroll' && (
        <div className="space-y-4">
          <Panel
            title="Payroll"
            subtitle={`Total net periode ${payrollPeriod}: ${money(payrollNet)}`}
            actions={
              <>
                <TextInput type="month" value={payrollPeriod} onChange={(event) => setPayrollPeriod(event.target.value)} className="h-8 w-36" />
                <Btn variant="outline" onClick={() => void act('hrd.payroll.generate', { period: payrollPeriod })}>Generate</Btn>
                <Btn variant="gold" onClick={() => void act('hrd.payroll.finalize')}><BadgeCheckIcon className="size-3.5" /> Finalisasi</Btn>
                <Btn
                  variant="ghost"
                  onClick={() =>
                    downloadCsv(`payroll-${payrollPeriod}.csv`, ['Nama', 'Outlet', 'Pokok', 'Tunjangan', 'Lembur', 'Bonus', 'Potongan', 'Net', 'Status'], board.payslips.filter((row) => row.period === payrollPeriod).map((row) => [row.employeeName, row.outletCode, row.base, row.allowance, row.overtime, row.bonus, row.deduction, row.net, row.status]))
                  }
                >
                  <DownloadIcon className="size-3.5" /> CSV
                </Btn>
              </>
            }
          >
            <Table
              head={['Karyawan', 'Outlet', 'Pokok', 'Tunjangan', 'Lembur', 'Bonus', 'Potongan', 'Net', 'Status']}
              rows={board.payslips.filter((row) => row.period === payrollPeriod).slice(0, 40).map((row) => [
                row.employeeName,
                row.outletCode,
                money(row.base),
                money(row.allowance),
                money(row.overtime),
                money(row.bonus),
                money(row.deduction),
                <span key="n" className="font-semibold text-gold">{money(row.net)}</span>,
                <Pill key="s" tone={row.status === 'final' ? 'matcha' : 'gold'}>{row.status}</Pill>
              ])}
              empty="Belum ada slip untuk periode ini. Klik Generate."
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill tone="lilac">{board.payslips.filter((row) => row.period === payrollPeriod).length} slip</Pill>
              <Pill tone="gold">Rata-rata {money(payrollNet / Math.max(1, board.payslips.filter((row) => row.period === payrollPeriod).length))}</Pill>
              <Pill tone="matcha">BPJS dipotong {money(180_000)}/orang</Pill>
            </div>
          </Panel>
          <Panel title="Kepatuhan payroll" subtitle="Rules yang diterapkan">
            <ul className="grid gap-2 text-[0.68rem] text-muted-foreground sm:grid-cols-2">
              <li>• Lembur maksimal 4 jam/hari, 18 jam/minggu.</li>
              <li>• Potongan BPJS karyawan Rp 180.000 per slip.</li>
              <li>• Tunjangan jabatan Rp 450.000 flat.</li>
              <li>• Finalisasi mengunci slip dari perubahan outlet.</li>
            </ul>
          </Panel>
        </div>
      )}

      {tab === 'development' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Training" subtitle="Selesaikan untuk sertifikasi internal">
            <ul className="space-y-2">
              {board.trainings.map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-2 rounded-xl border border-foreground/10 px-3 py-2">
                  <span>
                    <span className="text-[0.72rem] font-medium">{row.name}</span>
                    <span className="block text-[0.64rem] text-muted-foreground">{row.category} · {row.attendees} peserta</span>
                  </span>
                  <Btn size="xs" variant={row.done ? 'matcha' : 'outline'} onClick={() => void act('hrd.training.toggle', { id: row.id })}>{row.done ? 'selesai' : 'tandai'}</Btn>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Kontrak kerja" subtitle="Perpanjang dengan satu klik">
            <Table
              head={['Karyawan', 'Outlet', 'Berakhir', 'Status', 'Aksi']}
              rows={board.contracts.map((row) => [
                row.employeeName,
                row.outletCode,
                row.until,
                <Pill key="s" tone={row.status === 'active' ? 'matcha' : 'danger'}>{row.status}</Pill>,
                <Btn key="r" size="xs" variant="outline" onClick={() => void act('hrd.contract.renew', { id: row.id, until: new Date(Date.now() + 365 * 86_400_000).toISOString().slice(0, 10) })}>Perpanjang</Btn>
              ])}
            />
          </Panel>
        </div>
      )}

      {tab === 'warnings' && (
        <Panel title="Surat peringatan & disiplin" subtitle="Tercatat di profil karyawan" actions={<Btn variant="gold" onClick={() => setWarningOpen(true)}><FileWarningIcon className="size-3.5" /> Buat surat</Btn>}>
          {board.warnings.length === 0 ? <Empty title="Tidak ada catatan disiplin" /> : (
            <Table
              head={['Karyawan', 'Jenis', 'Catatan', 'Tanggal']}
              rows={board.warnings.map((row) => [row.employeeName, <Pill key="t" tone={row.type === 'SP3' ? 'danger' : 'gold'}>{row.type}</Pill>, row.note, row.at])}
            />
          )}
          <div className="mt-3 grid gap-2 text-[0.66rem] text-muted-foreground sm:grid-cols-3">
            <p>SP1 · teguran lisan/tertulis</p>
            <p>SP2 · berlaku 6 bulan</p>
            <p>SP3 · evaluasi hubungan kerja</p>
          </div>
        </Panel>
      )}

      {/* add employee */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Tambah akun karyawan">
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Nama lengkap"><TextInput value={employeeName} onChange={(event) => setEmployeeName(event.target.value)} placeholder="Nama karyawan" /></Field>
            <Field label="Peran sistem">
              <SelectInput value={employeeRole} onChange={(event) => { setEmployeeRole(event.target.value); setEmployeeId(''); }}>
                {STAFF_ROLES.map((item) => <option key={item.role} value={item.role}>{item.label}</option>)}
              </SelectInput>
            </Field>
            <Field label="ID karyawan">
              <TextInput value={employeeId} onChange={(event) => setEmployeeId(event.target.value.toUpperCase())} placeholder={suggestedId} />
            </Field>
            <Field label="Outlet">
              <SelectInput value={employeeOutlet} onChange={(event) => { setEmployeeOutlet(event.target.value); setEmployeeId(''); }}>
                {board.outletSettings.map((row) => <option key={row.code} value={row.code}>{row.name}</option>)}
              </SelectInput>
            </Field>
            <Field label="Gaji pokok"><TextInput type="number" value={employeeSalary} onChange={(event) => setEmployeeSalary(Number(event.target.value))} /></Field>
            <Field label="PIN awal (6 digit)">
              <TextInput
                inputMode="numeric"
                maxLength={6}
                value={employeePin}
                onChange={(event) => setEmployeePin(event.target.value.replace(/\D/g, '').slice(0, 6))}
                className="font-mono tracking-[0.3em]"
              />
            </Field>
          </div>
          <div className="rounded-xl border border-matcha/25 bg-matcha/5 px-3 py-2 text-[0.64rem] leading-5 text-muted-foreground">
            <p className="font-semibold text-matcha">Akun langsung aktif</p>
            <p>
              ID <span className="font-mono text-foreground">{employeeId || suggestedId}</span> · {roleMeta.label}. Karyawan masuk di{' '}
              <span className="font-mono text-foreground">/staff/login</span> memakai ID ini dan PIN <span className="font-mono text-foreground">{employeePin || '—'}</span>. Slip gaji draft ikut dibuat.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setAddOpen(false)}>Batal</Btn>
            <Btn
              variant="gold"
              disabled={!employeeName.trim() || employeePin.length !== 6}
              onClick={() => {
                const id = (employeeId || suggestedId).toUpperCase();
                void act('hrd.employee.add', { name: employeeName.trim(), id, jabatan: roleMeta.label, role: employeeRole, outletCode: employeeOutlet, baseSalary: employeeSalary, pin: employeePin }).then((message) => {
                  if (!message) return;
                  setNotice(message);
                  setAddOpen(false);
                  setEmployeeName('');
                  setEmployeeId('');
                  setEmployeePin('123456');
                });
              }}
            >
              Buat akun
            </Btn>
          </div>
        </div>
      </Modal>

      {/* edit employee */}
      <Modal open={Boolean(editEmployee)} onClose={() => setEditEmployee(null)} title="Edit karyawan">
        <div className="space-y-3">
          <Field label="Jabatan"><TextInput value={editJabatan} onChange={(event) => setEditJabatan(event.target.value)} /></Field>
          <Field label="Gaji pokok"><TextInput type="number" value={editSalary} onChange={(event) => setEditSalary(Number(event.target.value))} /></Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setEditEmployee(null)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('hrd.employee.update', { id: editEmployee, jabatan: editJabatan, baseSalary: editSalary }).then((message) => message && setEditEmployee(null))}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      {/* applicant */}
      <Modal open={applicantOpen} onClose={() => setApplicantOpen(false)} title="Tambah pelamar">
        <div className="space-y-3">
          <Field label="Nama"><TextInput value={applicantName} onChange={(event) => setApplicantName(event.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Posisi"><TextInput value={applicantRole} onChange={(event) => setApplicantRole(event.target.value)} /></Field>
            <Field label="Outlet">
              <SelectInput value={applicantOutlet} onChange={(event) => setApplicantOutlet(event.target.value)}>
                {board.outletSettings.map((row) => <option key={row.code} value={row.code}>{row.code}</option>)}
              </SelectInput>
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setApplicantOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('hrd.applicant.add', { name: applicantName, role: applicantRole, outletCode: applicantOutlet }).then((message) => message && setApplicantOpen(false))}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      {/* job */}
      <Modal open={jobOpen} onClose={() => setJobOpen(false)} title="Buat lowongan">
        <div className="space-y-3">
          <Field label="Posisi"><TextInput value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Outlet">
              <SelectInput value={jobOutlet} onChange={(event) => setJobOutlet(event.target.value)}>
                {board.outletSettings.map((row) => <option key={row.code} value={row.code}>{row.code}</option>)}
              </SelectInput>
            </Field>
            <Field label="Kuota"><TextInput type="number" min={1} value={jobQuota} onChange={(event) => setJobQuota(Number(event.target.value))} /></Field>
          </div>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setJobOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('hrd.job.create', { title: jobTitle, outletCode: jobOutlet, quota: jobQuota }).then((message) => message && setJobOpen(false))}>Publikasikan</Btn>
          </div>
        </div>
      </Modal>

      {/* interview */}
      <Modal open={interviewOpen} onClose={() => setInterviewOpen(false)} title="Jadwalkan interview">
        <div className="space-y-3">
          <Field label="Pelamar">
            <SelectInput value={interviewApplicant} onChange={(event) => setInterviewApplicant(event.target.value)}>
              <option value="">Pilih pelamar</option>
              {board.applicants.map((row) => <option key={row.id} value={row.id}>{row.name} · {row.role}</option>)}
            </SelectInput>
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Waktu"><TextInput type="datetime-local" value={interviewAt} onChange={(event) => setInterviewAt(event.target.value)} /></Field>
            <Field label="Mode">
              <SelectInput value={interviewMode} onChange={(event) => setInterviewMode(event.target.value as 'onsite' | 'online')}>
                <option value="onsite">onsite</option>
                <option value="online">online</option>
              </SelectInput>
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setInterviewOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('hrd.interview.add', { applicantId: interviewApplicant, at: interviewAt || undefined, mode: interviewMode }).then((message) => message && setInterviewOpen(false))}>Jadwalkan</Btn>
          </div>
        </div>
      </Modal>

      {/* hapus akun */}
      <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Hapus akun karyawan">
        <div className="space-y-3">
          <p className="text-[0.72rem] leading-6">
            Hapus akun <span className="font-semibold">{deleteTarget?.name}</span> ({deleteTarget?.id}, {deleteTarget?.outletCode})?
          </p>
          <ul className="space-y-1 rounded-xl border border-vermilion/30 bg-vermilion/[0.06] px-3 py-2 text-[0.66rem] leading-5 text-vermilion">
            <li>Akun hilang dari daftar karyawan dan tidak bisa login lagi.</li>
            <li>PIN tersimpannya ikut dihapus.</li>
            <li>Jadwal karyawan ini dihapus dari outletnya.</li>
            <li>Tindakan ini tidak bisa dibatalkan.</li>
          </ul>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setDeleteTarget(null)}>Batal</Btn>
            <Btn
              variant="danger"
              onClick={() => {
                const target = deleteTarget;
                if (!target) return;
                void act('hrd.employee.delete', { id: target.id }).then((message) => {
                  if (message) setDeleteTarget(null);
                });
              }}
            >
              Hapus akun
            </Btn>
          </div>
        </div>
      </Modal>

      {/* warning */}
      <Modal open={warningOpen} onClose={() => setWarningOpen(false)} title="Surat peringatan">
        <div className="space-y-3">
          <Field label="Karyawan">
            <SelectInput value={warningEmployee} onChange={(event) => setWarningEmployee(event.target.value)}>
              <option value="">Pilih karyawan</option>
              {board.employees.filter((row) => row.status === 'active').slice(0, 80).map((row) => <option key={row.id} value={row.id}>{row.name} · {row.outletCode}</option>)}
            </SelectInput>
          </Field>
          <Field label="Jenis">
            <SelectInput value={warningType} onChange={(event) => setWarningType(event.target.value)}>
              {['SP1', 'SP2', 'SP3'].map((type) => <option key={type}>{type}</option>)}
            </SelectInput>
          </Field>
          <Field label="Catatan"><TextArea value={warningNote} onChange={(event) => setWarningNote(event.target.value)} /></Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setWarningOpen(false)}>Batal</Btn>
            <Btn variant="danger" onClick={() => void act('hrd.warning.add', { employeeId: warningEmployee, type: warningType, note: warningNote }).then((message) => message && setWarningOpen(false))}>Terbitkan</Btn>
          </div>
        </div>
      </Modal>

      <div className={cn('text-[0.66rem] text-muted-foreground', tab === 'overview' && 'hidden')}>
        Semua aksi HRD tercatat pada audit pusat · {board.audit.length} entri
      </div>
    </div>
  );
}
