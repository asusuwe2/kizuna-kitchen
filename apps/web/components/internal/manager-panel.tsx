'use client';

import { useMemo, useState } from 'react';
import { AlertTriangleIcon, CalendarDaysIcon, CheckCheckIcon, ClipboardListIcon, DownloadIcon, MegaphoneIcon, PlusIcon, ShieldAlertIcon, WrenchIcon } from 'lucide-react';
import { useOutletOps } from './ops-context';
import { Btn, Bar, Empty, Field, Modal, Panel, Pill, SelectInput, Stat, Table, Tabs, TextArea, TextInput, downloadCsv, money } from './kit';
import { ManagerAnalytics, ManagerPeople } from './manager-extras';
import { cn } from '@/lib/utils';

type Tab = 'dashboard' | 'approvals' | 'schedule' | 'checklist' | 'logbook' | 'announcement' | 'assets' | 'complaints' | 'reports' | 'analytics' | 'people';

const SHIFTS: { id: 'pagi' | 'siang' | 'malam'; label: string; time: string }[] = [
  { id: 'pagi', label: 'Pagi', time: '08.00–16.00' },
  { id: 'siang', label: 'Siang', time: '12.00–22.00' },
  { id: 'malam', label: 'Malam', time: '15.00–22.30' }
];

export function ManagerPanel() {
  const { board, error, reload, act } = useOutletOps();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [decisionNote, setDecisionNote] = useState('');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [schedEmployee, setSchedEmployee] = useState('');
  const [schedDate, setSchedDate] = useState('');
  const [schedShift, setSchedShift] = useState<'pagi' | 'siang' | 'malam'>('pagi');
  const [logOpen, setLogOpen] = useState(false);
  const [logTag, setLogTag] = useState('shift');
  const [logText, setLogText] = useState('');
  const [annOpen, setAnnOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [assetOpen, setAssetOpen] = useState(false);
  const [assetName, setAssetName] = useState('');
  const [assetQty, setAssetQty] = useState(1);
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [complaintTable, setComplaintTable] = useState('Meja 1');
  const [complaintText, setComplaintText] = useState('');

  const dates = useMemo(() => [...new Set(board?.schedule.map((row) => row.date) ?? [])].sort(), [board]);
  const pending = board?.approvals.filter((row) => row.status === 'pending') ?? [];

  if (!board) {
    if (error) {
      return (
        <div className="space-y-3">
          <Empty title="Gagal memuat dashboard manajer" body={error} />
          <div className="flex justify-center">
            <Btn variant="gold" onClick={() => void reload()}>Coba lagi</Btn>
          </div>
        </div>
      );
    }
    return <Empty title="Memuat dashboard manajer…" />;
  }

  const onDuty = board.staff.filter((person) => person.shift === 'pagi');
  const statusCounts = board.tables.reduce<Record<string, number>>((acc, table) => {
    acc[table.status] = (acc[table.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <Tabs
        tabs={[
          { id: 'dashboard', label: 'Dashboard' },
          { id: 'approvals', label: 'Approval', badge: pending.length },
          { id: 'schedule', label: 'Jadwal shift' },
          { id: 'checklist', label: 'Checklist' },
          { id: 'logbook', label: 'Logbook' },
          { id: 'announcement', label: 'Pengumuman' },
          { id: 'assets', label: 'Aset' },
          { id: 'complaints', label: 'Komplain', badge: board.complaints.filter((row) => row.status === 'open').length },
          { id: 'reports', label: 'Laporan' },
          { id: 'analytics', label: 'Analitik menu' },
          { id: 'people', label: 'Staf & target' }
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'analytics' && <ManagerAnalytics />}
      {tab === 'people' && <ManagerPeople />}

      {tab === 'dashboard' && (
        <>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Omzet hari ini" value={money(board.totals.revenueToday)} note={`${board.totals.ordersToday} pesanan`} tone="gold" />
            <Stat label="Pesanan aktif" value={board.totals.openOrders} note={`${statusCounts.ready_pay ?? 0} meja siap bayar`} />
            <Stat label="Stok kritis" value={board.totals.lowStock} note="Perlu PO atau transfer" tone={board.totals.lowStock ? 'danger' : 'matcha'} />
            <Stat label="Approval pending" value={board.totals.pendingApprovals} note="PO, diskon, void, transfer" tone={pending.length ? 'gold' : 'default'} />
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
            <Panel title="Penjualan 14 hari" subtitle="Target harian Rp 32 juta" actions={<Btn variant="ghost" onClick={() => setTab('reports')}>Detail laporan</Btn>}>
              <div className="flex items-end gap-1.5">
                {board.sales.map((point) => {
                  const max = Math.max(...board.sales.map((row) => row.revenue), 1);
                  return (
                    <div key={point.day} className="group flex flex-1 flex-col items-center gap-1">
                      <div className="w-full rounded-t bg-gold/30 transition-colors group-hover:bg-gold" style={{ height: `${Math.max(8, (point.revenue / max) * 130)}px` }} title={`${point.day} · ${money(point.revenue)}`} />
                      <span className="text-[0.44rem] text-muted-foreground">{point.day.slice(8)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[0.64rem] text-muted-foreground">
                <span>Rata-rata {money(board.sales.reduce((sum, row) => sum + row.revenue, 0) / Math.max(1, board.sales.length))}</span>
                <span className="text-gold">Target harian {money(32_000_000)}</span>
              </div>
            </Panel>

            <Panel title="Status meja" subtitle="Optimasi tata letak & layanan">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { key: 'empty', label: 'Kosong', tone: 'muted' as const },
                  { key: 'seated', label: 'Terisi', tone: 'gold' as const },
                  { key: 'ordering', label: 'Memesan', tone: 'lilac' as const },
                  { key: 'ready_pay', label: 'Siap bayar', tone: 'danger' as const },
                  { key: 'cleaning', label: 'Dibersihkan', tone: 'matcha' as const }
                ].map((row) => (
                  <div key={row.key} className="flex items-center justify-between rounded-lg border border-foreground/10 px-2.5 py-2 text-[0.68rem]">
                    <Pill tone={row.tone}>{row.label}</Pill>
                    <span className="font-serif text-base">{statusCounts[row.key] ?? 0}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3">
                <p className="text-[0.58rem] tracking-[0.14em] text-muted-foreground uppercase">Petugas shift pagi</p>
                <p className="mt-1 text-[0.7rem]">{onDuty.slice(0, 5).map((person) => person.name.split(' ')[0]).join(' · ')} · {onDuty.length} orang</p>
              </div>
            </Panel>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Approval terbaru" actions={<Btn variant="ghost" onClick={() => setTab('approvals')}>Semua</Btn>}>
              {pending.length === 0 ? (
                <Empty title="Tidak ada approval" />
              ) : (
                <ul className="space-y-2">
                  {pending.slice(0, 3).map((row) => (
                    <li key={row.id} className="flex items-start justify-between gap-2 rounded-lg border border-foreground/10 px-3 py-2 text-[0.7rem]">
                      <span>
                        <span className="font-medium">{row.title}</span>
                        <span className="block text-[0.62rem] text-muted-foreground">{row.detail}</span>
                      </span>
                      <Pill tone="gold">{row.type}</Pill>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
            <Panel title="Komplain aktif" actions={<Btn variant="ghost" onClick={() => setTab('complaints')}>Kelola</Btn>}>
              {board.complaints.filter((row) => row.status === 'open').length === 0 ? (
                <Empty title="Tidak ada komplain terbuka" body="SLA respons 15 menit." />
              ) : (
                <ul className="space-y-2">
                  {board.complaints.filter((row) => row.status === 'open').map((row) => (
                    <li key={row.id} className="rounded-lg border border-vermilion/30 bg-vermilion/[0.05] px-3 py-2 text-[0.7rem]">
                      <p className="font-medium">{row.table}</p>
                      <p className="text-muted-foreground">{row.text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </>
      )}

      {tab === 'approvals' && (
        <Panel title="Inbox approval" subtitle="PO, diskon, void, refund, transfer, dan tukar shift">
          <div className="space-y-2">
            {board.approvals.map((row) => (
              <div key={row.id} className="rounded-xl border border-foreground/10 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[0.76rem] font-medium">{row.title}</p>
                    <p className="text-[0.66rem] text-muted-foreground">{row.detail} · {row.requestedBy} · {new Date(row.at).toLocaleString('id-ID')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {row.amount !== null && <span className="text-[0.72rem] text-gold">{money(row.amount)}</span>}
                    <Pill tone={row.status === 'pending' ? 'gold' : row.status === 'approved' ? 'matcha' : 'danger'}>{row.status}</Pill>
                  </div>
                </div>
                {row.status === 'pending' && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <TextInput value={decisionNote} onChange={(event) => setDecisionNote(event.target.value)} placeholder="Catatan approval (opsional)" className="h-7 w-56" />
                    <Btn size="xs" variant="matcha" onClick={() => void act('approval.decide', { id: row.id, decision: 'approved', note: decisionNote })}>Setujui</Btn>
                    <Btn size="xs" variant="danger" onClick={() => void act('approval.decide', { id: row.id, decision: 'rejected', note: decisionNote })}>Tolak</Btn>
                  </div>
                )}
                {row.decidedBy && <p className="mt-1 text-[0.6rem] text-muted-foreground">Diputuskan oleh {row.decidedBy}{row.note ? ` · ${row.note}` : ''}</p>}
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'schedule' && (
        <Panel
          title="Jadwal shift outlet"
          subtitle="Pagi 08–16 · Siang 12–22 · Malam 15–22.30 · validasi bentrok otomatis"
          actions={
            <>
              <Btn variant="outline" onClick={() => { setSchedEmployee(board.staff[0]?.id ?? ''); setSchedDate(dates[0] ?? new Date().toISOString().slice(0, 10)); setScheduleOpen(true); }}>
                <PlusIcon className="size-3.5" /> Tambah shift
              </Btn>
              <Btn variant="gold" onClick={() => void act('schedule.publish')}>
                <MegaphoneIcon className="size-3.5" /> Publikasikan
              </Btn>
            </>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-[0.68rem]">
              <thead>
                <tr className="text-left text-[0.54rem] tracking-[0.1em] text-muted-foreground uppercase">
                  <th className="py-2 pr-2">Karyawan</th>
                  {dates.map((date) => (
                    <th key={date} className="py-2 pr-2">{new Date(date).toLocaleDateString('id-ID', { weekday: 'short', day: '2-digit' })}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {board.staff.slice(0, 12).map((person) => (
                  <tr key={person.id} className="border-t border-foreground/[0.07]">
                    <td className="py-1.5 pr-2">
                      <span className="block font-medium">{person.name}</span>
                      <span className="text-[0.56rem] text-muted-foreground">{person.jabatan}</span>
                    </td>
                    {dates.map((date) => {
                      const rows = board.schedule.filter((row) => row.employeeId === person.id && row.date === date);
                      return (
                        <td key={date} className="py-1.5 pr-2">
                          {rows.length === 0 ? (
                            <span className="text-muted-foreground">—</span>
                          ) : (
                            <span className="flex flex-col gap-1">
                              {rows.map((row) => (
                                <button
                                  key={row.id}
                                  type="button"
                                  onClick={() => void act('schedule.remove', { id: row.id })}
                                  title="Klik untuk menghapus shift"
                                  className={cn('rounded-full border px-1.5 py-0.5 text-[0.54rem]', row.published ? 'border-matcha/35 bg-matcha/10 text-matcha' : 'border-gold/35 bg-gold/10 text-gold')}
                                >
                                  {row.shift}
                                </button>
                              ))}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[0.62rem] text-muted-foreground">Klik nama shift untuk menghapus. Jadwal belum dipublikasikan ditandai gold.</p>
        </Panel>
      )}

      {tab === 'checklist' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {(['opening', 'closing'] as const).map((group) => (
            <Panel key={group} title={group === 'opening' ? 'Checklist opening 08.00–10.00' : 'Checklist closing 22.00–22.30'} subtitle={group === 'opening' ? 'Prep sebelum mall buka' : 'Tutup bersama mall'}>
              <ul className="space-y-1.5">
                {board.checklist[group].map((item) => (
                  <li key={item.label}>
                    <button type="button" onClick={() => void act('checklist.toggle', { list: group, label: item.label })} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[0.72rem] hover:bg-foreground/5">
                      <span className={cn('grid size-4 place-items-center rounded border', item.done ? 'border-matcha bg-matcha text-brand-black' : 'border-foreground/25')}>{item.done && <CheckCheckIcon className="size-3" />}</span>
                      <span className={cn(item.done && 'line-through opacity-60')}>{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-3">
                <Bar value={board.checklist[group].filter((item) => item.done).length} max={board.checklist[group].length} tone="matcha" />
                <p className="mt-1 text-[0.62rem] text-muted-foreground">{board.checklist[group].filter((item) => item.done).length}/{board.checklist[group].length} selesai</p>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {tab === 'logbook' && (
        <Panel title="Logbook outlet" subtitle="Catatan kejadian penting per shift" actions={<Btn variant="gold" onClick={() => setLogOpen(true)}><PlusIcon className="size-3.5" /> Catatan</Btn>}>
          <ul className="space-y-2">
            {board.logbook.map((row) => (
              <li key={row.id} className="rounded-xl border border-foreground/10 px-3 py-2 text-[0.72rem]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{row.text}</span>
                  <Pill tone={row.tag === 'dapur' ? 'lilac' : row.tag === 'kasir' ? 'matcha' : 'gold'}>{row.tag}</Pill>
                </div>
                <p className="mt-0.5 text-[0.6rem] text-muted-foreground">{row.by} · {new Date(row.at).toLocaleString('id-ID')}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {tab === 'announcement' && (
        <Panel title="Pengumuman internal" subtitle="Terkirim ke seluruh karyawan outlet" actions={<Btn variant="gold" onClick={() => setAnnOpen(true)}><MegaphoneIcon className="size-3.5" /> Buat</Btn>}>
          <ul className="space-y-2">
            {board.announcements.map((row) => (
              <li key={row.id} className="rounded-xl border border-foreground/10 px-3 py-2">
                <p className="text-[0.76rem] font-medium">{row.title}</p>
                <p className="mt-0.5 text-[0.68rem] text-muted-foreground">{row.body}</p>
                <p className="mt-1 text-[0.58rem] text-gold">{row.by} · {new Date(row.at).toLocaleString('id-ID')}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {tab === 'assets' && (
        <Panel title="Inventaris aset outlet" subtitle="Peralatan, seragam, tablet POS" actions={<Btn variant="gold" onClick={() => setAssetOpen(true)}><WrenchIcon className="size-3.5" /> Aset</Btn>}>
          <Table
            head={['Nama', 'Qty', 'Kondisi', 'Catatan', 'Ubah kondisi']}
            rows={board.assets.map((row) => [
              row.name,
              row.qty,
              <Pill key="c" tone={row.condition === 'baik' ? 'matcha' : 'danger'}>{row.condition}</Pill>,
              row.note || '—',
              <div key="a" className="flex gap-1">
                {(['baik', 'rusak', 'hilang'] as const).map((condition) => (
                  <Btn key={condition} size="xs" variant="outline" onClick={() => void act('asset.condition', { id: row.id, condition })}>{condition}</Btn>
                ))}
              </div>
            ])}
          />
        </Panel>
      )}

      {tab === 'complaints' && (
        <Panel title="Komplain pelanggan" subtitle="Eskalasi dengan timer SLA" actions={<Btn variant="gold" onClick={() => setComplaintOpen(true)}><ShieldAlertIcon className="size-3.5" /> Catat</Btn>}>
          <div className="space-y-2">
            {board.complaints.map((row) => (
              <div key={row.id} className="rounded-xl border border-foreground/10 px-3 py-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[0.74rem] font-medium">{row.table}</p>
                  <Pill tone={row.status === 'open' ? 'danger' : 'matcha'}>{row.status}{row.status === 'resolved' ? ` · ${row.slaMinutes} mnt` : ''}</Pill>
                </div>
                <p className="text-[0.68rem] text-muted-foreground">{row.text}</p>
                {row.resolution && <p className="mt-1 text-[0.64rem] text-matcha">{row.resolution}</p>}
                {row.status === 'open' && (
                  <Btn size="xs" variant="matcha" className="mt-2" onClick={() => void act('complaint.resolve', { id: row.id, resolution: 'Ditangani manajer di tempat' })}>Selesaikan</Btn>
                )}
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'reports' && (
        <div className="space-y-4">
          <Panel
            title="Laporan penjualan outlet"
            subtitle="Omzet, pesanan, dan status transaksi"
            actions={
              <Btn variant="outline" onClick={() => downloadCsv(`laporan-${board.outlet.code}.csv`, ['Tanggal', 'Omzet', 'Pesanan'], board.sales.map((row) => [row.day, row.revenue, row.orders]))}>
                <DownloadIcon className="size-3.5" /> Export CSV
              </Btn>
            }
          >
            <Table head={['Tanggal', 'Omzet', 'Pesanan', 'Rata-rata/order']} rows={board.sales.slice().reverse().map((row) => [row.day, money(row.revenue), row.orders, money(row.revenue / Math.max(1, row.orders))])} />
          </Panel>
          <div className="grid gap-3 sm:grid-cols-3">
            <Panel title="Ringkasan shift">
              <Stat label="Penjualan kas" value={money(board.cash.totals.sales)} tone="gold" />
              <p className="mt-2 text-[0.66rem] text-muted-foreground">Kas seharusnya {money(board.cash.totals.expected)}</p>
            </Panel>
            <Panel title="Waste & stok">
              <Stat label="Nilai waste" value={money(board.inventory.waste.reduce((sum, row) => sum + row.cost, 0))} tone="danger" />
              <p className="mt-2 text-[0.66rem] text-muted-foreground">{board.totals.lowStock} bahan di bawah minimum</p>
            </Panel>
            <Panel title="Layanan">
              <Stat label="Komplain selesai" value={`${board.complaints.filter((row) => row.status === 'resolved').length}/${board.complaints.length}`} tone="matcha" />
              <p className="mt-2 text-[0.66rem] text-muted-foreground">Rata-rata SLA {Math.round(board.complaints.reduce((sum, row) => sum + row.slaMinutes, 0) / Math.max(1, board.complaints.length))} menit</p>
            </Panel>
          </div>
          <Panel title="Checklist kepatuhan" subtitle="Kelengkapan operasional harian">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-[0.62rem] text-muted-foreground uppercase">Opening</p>
                <Bar value={board.checklist.opening.filter((item) => item.done).length} max={board.checklist.opening.length} tone="matcha" />
              </div>
              <div>
                <p className="text-[0.62rem] text-muted-foreground uppercase">Closing</p>
                <Bar value={board.checklist.closing.filter((item) => item.done).length} max={board.checklist.closing.length} tone="gold" />
              </div>
            </div>
          </Panel>
        </div>
      )}

      {/* schedule */}
      <Modal open={scheduleOpen} onClose={() => setScheduleOpen(false)} title="Tambah shift">
        <div className="space-y-3">
          <Field label="Karyawan">
            <SelectInput value={schedEmployee} onChange={(event) => setSchedEmployee(event.target.value)}>
              {board.staff.map((person) => (
                <option key={person.id} value={person.id}>{person.name} · {person.jabatan}</option>
              ))}
            </SelectInput>
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Tanggal">
              <TextInput type="date" value={schedDate} onChange={(event) => setSchedDate(event.target.value)} />
            </Field>
            <Field label="Shift">
              <SelectInput value={schedShift} onChange={(event) => setSchedShift(event.target.value as 'pagi' | 'siang' | 'malam')}>
                {SHIFTS.map((shift) => (
                  <option key={shift.id} value={shift.id}>{shift.label} · {shift.time}</option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setScheduleOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('schedule.add', { employeeId: schedEmployee, date: schedDate, shift: schedShift }).then((message) => message && setScheduleOpen(false))}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      {/* log */}
      <Modal open={logOpen} onClose={() => setLogOpen(false)} title="Catatan logbook">
        <div className="space-y-3">
          <Field label="Tag">
            <SelectInput value={logTag} onChange={(event) => setLogTag(event.target.value)}>
              {['shift', 'dapur', 'kasir', 'layanan', 'insiden'].map((tag) => (
                <option key={tag}>{tag}</option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Catatan">
            <TextArea value={logText} onChange={(event) => setLogText(event.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setLogOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('logbook.add', { tag: logTag, text: logText }).then((message) => message && setLogOpen(false))}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      {/* announcement */}
      <Modal open={annOpen} onClose={() => setAnnOpen(false)} title="Pengumuman outlet">
        <div className="space-y-3">
          <Field label="Judul">
            <TextInput value={annTitle} onChange={(event) => setAnnTitle(event.target.value)} />
          </Field>
          <Field label="Isi">
            <TextArea value={annBody} onChange={(event) => setAnnBody(event.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setAnnOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('announcement.add', { title: annTitle, body: annBody }).then((message) => message && setAnnOpen(false))}>Kirim</Btn>
          </div>
        </div>
      </Modal>

      {/* asset */}
      <Modal open={assetOpen} onClose={() => setAssetOpen(false)} title="Tambah aset">
        <div className="space-y-3">
          <Field label="Nama aset">
            <TextInput value={assetName} onChange={(event) => setAssetName(event.target.value)} />
          </Field>
          <Field label="Qty">
            <TextInput type="number" min={1} value={assetQty} onChange={(event) => setAssetQty(Number(event.target.value))} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setAssetOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('asset.add', { name: assetName, qty: assetQty }).then((message) => message && setAssetOpen(false))}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      {/* complaint */}
      <Modal open={complaintOpen} onClose={() => setComplaintOpen(false)} title="Catat komplain">
        <div className="space-y-3">
          <Field label="Meja">
            <SelectInput value={complaintTable} onChange={(event) => setComplaintTable(event.target.value)}>
              {board.tables.map((table) => (
                <option key={table.id}>{table.label}</option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Keluhan">
            <TextArea value={complaintText} onChange={(event) => setComplaintText(event.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setComplaintOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('complaint.add', { table: complaintTable, text: complaintText }).then((message) => message && setComplaintOpen(false))}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      <Panel title="Panic button" subtitle="Eskalasi darurat ke manajer, owner, dan security" className="border-vermilion/30">
        <div className="flex flex-wrap items-center gap-3">
          <Btn variant="danger" onClick={() => void act('logbook.add', { tag: 'insiden', text: `PANIC dipicu oleh manajer · ${new Date().toLocaleString('id-ID')}` })}>
            <AlertTriangleIcon className="size-4" /> Aktifkan panic
          </Btn>
          <p className="text-[0.68rem] text-muted-foreground">Kejadian tercatat di logbook dan notifikasi outlet.</p>
        </div>
      </Panel>

      <div className="flex flex-wrap gap-2 text-[0.62rem] text-muted-foreground">
        <span className="inline-flex items-center gap-1"><CalendarDaysIcon className="size-3" /> {dates.length} hari jadwal</span>
        <span className="inline-flex items-center gap-1"><ClipboardListIcon className="size-3" /> {board.staff.length} karyawan</span>
      </div>
    </div>
  );
}
