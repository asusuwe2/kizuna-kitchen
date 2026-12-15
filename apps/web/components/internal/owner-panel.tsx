'use client';

import { useMemo, useState } from 'react';
import { BookmarkIcon, Building2Icon, DownloadIcon, KeyRoundIcon, PenLineIcon, PresentationIcon, SendIcon, SettingsIcon } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { useHq } from './ops-context';
import type { OutletBoard } from './types';
import { Btn, Bar, Empty, Field, Modal, Panel, Pill, SelectInput, Stat, Table, Tabs, TextInput, downloadCsv, money } from './kit';
import { OwnerConsolidation, OwnerCustomers, OwnerPermissions, OwnerPoSignature, OwnerTargets } from './hq-extras';
import { cn } from '@/lib/utils';

type Tab = 'overview' | 'outlets' | 'menu' | 'access' | 'approvals' | 'consolidation' | 'po' | 'customers';

export function OwnerPanel() {
  const { board, loading, error, reload, act } = useHq();
  const [tab, setTab] = useState<Tab>('overview');
  const [presentation, setPresentation] = useState(false);
  const [search, setSearch] = useState('');
  const [menuQuery, setMenuQuery] = useState('');
  const [editMenu, setEditMenu] = useState<string | null>(null);
  const [menuPrice, setMenuPrice] = useState(0);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [comment, setComment] = useState('');
  const [configTax, setConfigTax] = useState(0);
  const [configService, setConfigService] = useState(0);
  const [configPoints, setConfigPoints] = useState(0);
  const [configPromo, setConfigPromo] = useState(0);
  const [configTouched, setConfigTouched] = useState(false);
  const [watchCode, setWatchCode] = useState<string | null>(null);
  const [watch, setWatch] = useState<OutletBoard | null>(null);
  const [watchError, setWatchError] = useState<string | null>(null);

  async function openWatch(code: string) {
    setWatchCode(code);
    setWatch(null);
    setWatchError(null);
    try {
      const data = await api<OutletBoard>(`/ops/outlet/${encodeURIComponent(code)}/board`);
      setWatch(data);
    } catch (reason) {
      setWatchError(reason instanceof ApiError ? reason.message : 'Gagal memuat board outlet.');
    }
  }

  const outlets = useMemo(() => {
    if (!board) return [];
    return board.kpis.filter((row) => `${row.name} ${row.city} ${row.manager} ${row.code}`.toLowerCase().includes(search.toLowerCase()));
  }, [board, search]);

  if (!board) {
    if (error) {
      return (
        <div className="space-y-3">
          <Empty title="Gagal memuat konsol owner" body={error} />
          <div className="flex justify-center">
            <Btn variant="gold" onClick={() => void reload()}>Coba lagi</Btn>
          </div>
        </div>
      );
    }
    return <Empty title="Memuat konsol owner…" body="Menarik KPI 15 outlet dan audit HQ." />;
  }

  const maxRevenue = Math.max(...board.kpis.map((row) => row.revenue), 1);
  const selectedMenu = board.masterMenu.find((row) => row.id === editMenu);
  const config = { tax: board.config.tax, service: board.config.service, pointsPer: board.config.pointsPer, promoMax: board.config.promoMax };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[0.66rem] text-muted-foreground">Snapshot {new Date().toLocaleString('id-ID')} · 15 outlet · {board.totals.employees} karyawan</p>
        <div className="flex flex-wrap gap-2">
          <Btn variant="outline" onClick={() => setPresentation((value) => !value)}>
            <PresentationIcon className="size-3.5" /> {presentation ? 'Keluar presentasi' : 'Mode presentasi'}
          </Btn>
          <Btn variant="outline" onClick={() => void act('owner.bookmark.add', { label: `Snapshot ${new Date().toLocaleDateString('id-ID')}` })}>
            <BookmarkIcon className="size-3.5" /> Simpan tampilan
          </Btn>
          <Btn
            variant="gold"
            onClick={() => downloadCsv('owner-kpi-outlet.csv', ['Kode', 'Outlet', 'Kota', 'Omzet', 'Pesanan', 'Rating', 'Manajer'], board.kpis.map((row) => [row.code, row.name, row.city, row.revenue, row.orders, row.rating, row.manager]))}
          >
            <DownloadIcon className="size-3.5" /> Export CSV
          </Btn>
        </div>
      </div>

      <div className={cn('grid gap-2 sm:grid-cols-2 lg:grid-cols-4', presentation && 'lg:grid-cols-4')}>
        <Stat label="Omzet bulan ini" value={money(board.totals.revenueMonth)} note="Semua kanal" tone="gold" />
        <Stat label="Outlet aktif" value={board.totals.outlets} note={`${board.outletSettings.filter((row) => row.active).length} buka hari ini`} />
        <Stat label="Member loyalty" value={board.totals.members.toLocaleString('id-ID')} note={`${board.growth.at(-1)?.churn ?? 0}% churn`} tone="matcha" />
        <Stat label="Alert kritis" value={board.totals.criticalAlerts} note="Butuh keputusan owner" tone={board.totals.criticalAlerts ? 'danger' : 'matcha'} />
      </div>

      <Tabs
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'outlets', label: 'Outlet', badge: board.totals.outlets },
          { id: 'menu', label: 'Menu & harga' },
          { id: 'access', label: 'Akses & audit' },
          { id: 'approvals', label: 'Approval & TTD', badge: board.kpiApprovals.filter((row) => !row.signed).length },
          { id: 'consolidation', label: 'Konsolidasi & target' },
          { id: 'po', label: 'PO & izin', badge: board.poApprovals.length },
          { id: 'customers', label: 'Pelanggan' }
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'consolidation' && (
        <div className="space-y-4">
          <OwnerConsolidation />
          <OwnerTargets />
        </div>
      )}
      {tab === 'po' && (
        <div className="space-y-4">
          <OwnerPoSignature />
          <OwnerPermissions />
        </div>
      )}
      {tab === 'customers' && <OwnerCustomers />}

      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
            <Panel title="Tren omzet 30 hari" subtitle="Semua outlet · target bulan berjalan">
              <div className="flex items-end gap-1">
                {board.trend.map((point) => {
                  const max = Math.max(...board.trend.map((row) => row.revenue), 1);
                  return <div key={point.day} className="flex-1 rounded-t bg-gold/35 hover:bg-gold" style={{ height: `${Math.max(6, (point.revenue / max) * 150)}px` }} title={`${point.day} · ${money(point.revenue)}`} />;
                })}
              </div>
              <div className="mt-3 flex flex-wrap justify-between gap-2 text-[0.64rem] text-muted-foreground">
                <span>Rata-rata {money(board.trend.reduce((sum, row) => sum + row.revenue, 0) / Math.max(1, board.trend.length))}/hari</span>
                <span>{board.trend.reduce((sum, row) => sum + row.orders, 0).toLocaleString('id-ID')} pesanan</span>
              </div>
            </Panel>

            <Panel title="Alert & persetujuan" subtitle="Klik untuk menandai selesai">
              <ul className="space-y-2">
                {board.alerts.slice(0, 4).map((alert) => (
                  <li key={alert.id} className="rounded-xl border border-foreground/10 px-3 py-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[0.72rem] font-medium">{alert.title}</p>
                        <p className="text-[0.62rem] text-muted-foreground">{alert.body}</p>
                      </div>
                      <Pill tone={alert.level === 'critical' ? 'danger' : alert.level === 'warning' ? 'gold' : 'muted'}>{alert.level}</Pill>
                    </div>
                    {!alert.ack && (
                      <Btn size="xs" variant="ghost" className="mt-1" onClick={() => void act('owner.alert.ack', { id: alert.id })}>Tandai selesai</Btn>
                    )}
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          <Panel title="Peta performa outlet" subtitle="Klik kartu untuk fokus. Warna menunjukkan capaian terhadap outlet terbaik.">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {board.kpis.slice(0, 6).map((row) => (
                <div key={row.code} className="rounded-xl border border-foreground/10 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-serif text-sm">{row.name}</p>
                      <p className="text-[0.6rem] text-muted-foreground">{row.city} · {row.manager}</p>
                    </div>
                    <Pill tone={row.delta >= 0 ? 'matcha' : 'danger'}>{row.delta >= 0 ? '+' : ''}{row.delta}%</Pill>
                  </div>
                  <p className="mt-2 text-[0.78rem] text-gold">{money(row.revenue)}</p>
                  <div className="mt-1"><Bar value={row.revenue} max={maxRevenue} tone={row.delta >= 0 ? 'matcha' : 'danger'} /></div>
                  <p className="mt-1 text-[0.58rem] text-muted-foreground">{row.orders} pesanan · ★ {row.rating}</p>
                </div>
              ))}
            </div>
          </Panel>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Catatan owner" subtitle="Komentar untuk tim pusat">
              <div className="flex gap-2">
                <TextInput value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Contoh: dorong promo ramen di outlet AEON" />
                <Btn variant="gold" onClick={() => void act('owner.comment.add', { text: comment }).then((message) => message && setComment(''))}>Kirim</Btn>
              </div>
              <ul className="mt-3 space-y-1.5">
                {board.comments.slice(0, 4).map((row) => (
                  <li key={row.id} className="rounded-lg bg-foreground/[0.03] px-2.5 py-1.5 text-[0.68rem]">
                    {row.text}
                    <span className="ml-1 text-[0.56rem] text-muted-foreground">· {new Date(row.at).toLocaleDateString('id-ID')}</span>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Tampilan tersimpan" subtitle="Bookmark snapshot KPI">
              {board.bookmarks.length === 0 ? (
                <Empty title="Belum ada tampilan disimpan" body="Simpan snapshot untuk dibuka lagi saat rapat." />
              ) : (
                <ul className="flex flex-wrap gap-1.5">
                  {board.bookmarks.map((row) => (
                    <li key={row.id}><Pill tone="gold">{row.label}</Pill></li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </div>
      )}

      {tab === 'outlets' && (
        <Panel
          title="Jaringan outlet"
          subtitle="15 lokasi · jam operasional dan status buka"
          actions={<TextInput value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari outlet / kota / manajer" className="h-8 w-52" />}
        >
          <Table
            head={['Outlet', 'Kota', 'Omzet', 'Pesanan', 'Rating', 'Manajer', 'Jam', 'Status']}
            rows={outlets.map((row) => {
              const setting = board.outletSettings.find((item) => item.code === row.code);
              return [
                <div key="n">
                  <p className="font-medium">{row.name}</p>
                  <p className="text-[0.56rem] text-muted-foreground">{row.code}</p>
                </div>,
                row.city,
                money(row.revenue),
                row.orders,
                `★ ${row.rating}`,
                row.manager,
                <div key="h" className="flex items-center gap-1">
                  <TextInput
                    type="time"
                    defaultValue={setting?.open ?? '10:00'}
                    onBlur={(event) => void act('owner.outlet.update', { code: row.code, open: event.target.value })}
                    className="h-7 w-20"
                  />
                  <TextInput
                    type="time"
                    defaultValue={setting?.close ?? '22:00'}
                    onBlur={(event) => void act('owner.outlet.update', { code: row.code, close: event.target.value })}
                    className="h-7 w-20"
                  />
                </div>,
                <div key="a" className="flex flex-col gap-1">
                  <Btn size="xs" variant={setting?.active === false ? 'outline' : 'matcha'} onClick={() => void act('owner.outlet.update', { code: row.code, active: setting?.active === false })}>
                    {setting?.active === false ? 'Buka' : 'Aktif'}
                  </Btn>
                  <Btn size="xs" variant="ghost" onClick={() => void openWatch(row.code)}>Lihat board</Btn>
                </div>
              ];
            })}
          />
          <p className="mt-2 text-[0.62rem] text-muted-foreground">Board outlet dibuka read-only: owner melihat meja, KDS, stok, dan kas tanpa dapat mengubah operasional.</p>
        </Panel>
      )}

      {tab === 'menu' && (
        <Panel
          title="Master menu & harga"
          subtitle="Perubahan harga dapat disinkronkan ke 15 outlet"
          actions={<TextInput value={menuQuery} onChange={(event) => setMenuQuery(event.target.value)} placeholder="Cari menu" className="h-8 w-48" />}
        >
          <Table
            head={['Menu', 'Kategori', 'Harga', 'Status', 'Sinkron', 'Aksi']}
            rows={board.masterMenu
              .filter((row) => row.name.toLowerCase().includes(menuQuery.toLowerCase()))
              .map((row) => [
                <span key="n" className="font-medium">{row.name}</span>,
                row.category,
                money(row.price),
                <Pill key="s" tone={row.active ? 'matcha' : 'danger'}>{row.active ? 'aktif' : 'nonaktif'}</Pill>,
                row.popular ? <Pill key="p" tone="gold">populer</Pill> : '—',
                <div key="a" className="flex gap-1">
                  <Btn size="xs" variant="outline" onClick={() => { setEditMenu(row.id); setMenuPrice(row.price); }}>Edit</Btn>
                  <Btn size="xs" variant="ghost" onClick={() => void act('owner.priceSync', { id: row.id })}>Sync harga</Btn>
                </div>
              ])}
          />
          <p className="mt-2 text-[0.62rem] text-muted-foreground">Sinkronisasi harga masuk audit log dan diterapkan ke seluruh outlet.</p>
        </Panel>
      )}

      {tab === 'access' && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Kebijakan transaksi" subtitle="Pajak, service, poin, dan batas promo">
              <div className="grid gap-2 sm:grid-cols-2">
                <Field label="Pajak (%)"><TextInput type="number" value={configTouched ? configTax : config.tax} onChange={(event) => { setConfigTouched(true); setConfigTax(Number(event.target.value)); }} /></Field>
                <Field label="Service (%)"><TextInput type="number" value={configTouched ? configService : config.service} onChange={(event) => { setConfigTouched(true); setConfigService(Number(event.target.value)); }} /></Field>
                <Field label="Rupiah / poin"><TextInput type="number" value={configTouched ? configPoints : config.pointsPer} onChange={(event) => { setConfigTouched(true); setConfigPoints(Number(event.target.value)); }} /></Field>
                <Field label="Diskon maks (%)"><TextInput type="number" value={configTouched ? configPromo : config.promoMax} onChange={(event) => { setConfigTouched(true); setConfigPromo(Number(event.target.value)); }} /></Field>
              </div>
              <Btn
                variant="gold"
                className="mt-3"
                onClick={() =>
                  void act('owner.config', {
                    tax: configTouched ? configTax : config.tax,
                    service: configTouched ? configService : config.service,
                    pointsPer: configTouched ? configPoints : config.pointsPer,
                    promoMax: configTouched ? configPromo : config.promoMax
                  })
                }
              >
                <SettingsIcon className="size-3.5" /> Simpan kebijakan
              </Btn>
            </Panel>

            <Panel title="Broadcast HQ" subtitle="Pesan ke seluruh outlet" actions={<Btn variant="gold" onClick={() => setBroadcastOpen(true)}><SendIcon className="size-3.5" /> Buat</Btn>}>
              <ul className="space-y-2">
                {board.broadcast.slice(0, 3).map((row) => (
                  <li key={row.id} className="rounded-xl border border-foreground/10 px-3 py-2">
                    <p className="text-[0.72rem] font-medium">{row.title}</p>
                    <p className="text-[0.64rem] text-muted-foreground">{row.body}</p>
                    <p className="mt-1 text-[0.56rem] text-gold">{new Date(row.at).toLocaleString('id-ID')}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          <Panel title="Akses & sesi aktif" subtitle="Cabut sesi yang mencurigakan">
            <Table
              head={['Aktor', 'Perangkat', 'Kota', 'Waktu', 'Aksi']}
              rows={board.sessions.map((row) => [
                row.actor,
                row.device,
                row.city,
                new Date(row.at).toLocaleString('id-ID'),
                <Btn key="r" size="xs" variant="danger" onClick={() => void act('owner.session.revoke', { id: row.id })}><KeyRoundIcon className="size-3" /> Cabut</Btn>
              ])}
            />
          </Panel>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="RBAC" subtitle="Matriks peran dan modul">
              <Table head={['Peran', 'Modul']} rows={board.rbac.map((row) => [row.role, row.modules.join(' · ')])} />
            </Panel>
            <Panel title="Audit trail" subtitle="Jejak aktivitas pusat">
              <ul className="space-y-1.5">
                {board.audit.slice(0, 8).map((row) => (
                  <li key={row.id} className="flex items-start justify-between gap-2 border-b border-foreground/[0.06] pb-1.5 text-[0.66rem] last:border-0">
                    <span>
                      <span className="font-medium">{row.action}</span>
                      <span className="block text-[0.56rem] text-muted-foreground">{row.actor} · {row.scope}</span>
                    </span>
                    <span className="shrink-0 text-[0.56rem] text-muted-foreground">{new Date(row.at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      )}

      {tab === 'approvals' && (
        <div className="space-y-4">
          <Panel title="Approval KPI & investasi" subtitle="Tanda tangan digital tersimpan di audit">
            <Table
              head={['Item', 'Nilai', 'Status', 'Aksi']}
              rows={board.kpiApprovals.map((row) => [
                row.title,
                money(row.amount),
                <Pill key="s" tone={row.signed ? 'matcha' : 'gold'}>{row.signed ? 'signed' : 'menunggu'}</Pill>,
                row.signed ? '—' : <Btn key="s" size="xs" variant="gold" onClick={() => void act('owner.sign', { approvalId: row.id })}><PenLineIcon className="size-3" /> Tanda tangan</Btn>
              ])}
            />
          </Panel>
          <Panel title="Ringkasan persetujuan outlet" subtitle="Approval operasional seluruh outlet (read-only di portal pusat)">
            <p className="text-[0.7rem] text-muted-foreground">
              Approval PO, diskon, void, dan refund diputuskan manajer outlet. Owner melihat jejak keputusan melalui audit trail dan dapat menandatangani approval KPI di atas.
            </p>
            <Btn variant="outline" className="mt-3" onClick={() => setTab('access')}>Lihat audit trail</Btn>
          </Panel>
        </div>
      )}

      <Modal open={Boolean(watchCode)} onClose={() => setWatchCode(null)} title={`Board ${watchCode ?? ''} · read-only`} wide>
        {watchError ? (
          <p className="text-[0.74rem] text-vermilion">{watchError}</p>
        ) : !watch ? (
          <Empty title="Memuat board outlet…" />
        ) : (
          <div className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-4">
              <Stat label="Omzet hari ini" value={money(watch.totals.revenueToday)} tone="gold" />
              <Stat label="Pesanan aktif" value={watch.totals.openOrders} />
              <Stat label="Stok kritis" value={watch.totals.lowStock} tone={watch.totals.lowStock ? 'danger' : 'matcha'} />
              <Stat label="Approval" value={watch.totals.pendingApprovals} tone="gold" />
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              <Table
                head={['Meja', 'Status', 'Tamu', 'Server']}
                rows={watch.tables.slice(0, 10).map((table) => [table.label, <Pill key="s" tone={table.status === 'empty' ? 'muted' : table.status === 'ready_pay' ? 'danger' : 'gold'}>{table.status}</Pill>, table.seats, table.server ?? '—'])}
              />
              <Table
                head={['Tiket KDS', 'Stasiun', 'Status', 'Item']}
                rows={watch.kds.tickets.slice(0, 8).map((ticket) => [ticket.id, ticket.station, <Pill key="s" tone={ticket.status === 'ready' ? 'matcha' : 'gold'}>{ticket.status}</Pill>, ticket.items.reduce((sum, item) => sum + item.qty, 0)])}
              />
            </div>
            <Table
              head={['Bahan kritis', 'Sisa', 'Minimum', 'Satuan']}
              rows={watch.inventory.ingredients.filter((item) => item.qty <= item.min).slice(0, 8).map((item) => [item.name, item.qty, item.min, item.unit])}
              empty="Tidak ada bahan di bawah minimum."
            />
            <div className="flex flex-wrap items-center gap-2 text-[0.64rem] text-muted-foreground">
              <Pill tone={watch.cash.session.status === 'open' ? 'matcha' : 'muted'}>kas {watch.cash.session.status}</Pill>
              <span>Penjualan shift {money(watch.cash.totals.sales)}</span>
              <span>Kas seharusnya {money(watch.cash.totals.expected)}</span>
              <span>{watch.staff.length} karyawan</span>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(editMenu)} onClose={() => setEditMenu(null)} title={`Edit ${selectedMenu?.name ?? 'menu'}`}>
        <div className="space-y-3">
          <Field label="Harga jual">
            <TextInput type="number" value={menuPrice} onChange={(event) => setMenuPrice(Number(event.target.value))} />
          </Field>
          <Field label="Status">
            <SelectInput
              defaultValue={selectedMenu?.active ? 'aktif' : 'nonaktif'}
              onChange={(event) => void act('owner.menu.update', { id: editMenu, active: event.target.value === 'aktif' })}
            >
              <option>aktif</option>
              <option>nonaktif</option>
            </SelectInput>
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setEditMenu(null)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('owner.menu.update', { id: editMenu, price: menuPrice }).then((message) => message && setEditMenu(null))}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={broadcastOpen} onClose={() => setBroadcastOpen(false)} title="Broadcast ke seluruh outlet">
        <div className="space-y-3">
          <Field label="Judul"><TextInput value={broadcastTitle} onChange={(event) => setBroadcastTitle(event.target.value)} /></Field>
          <Field label="Isi pesan"><TextInput value={broadcastBody} onChange={(event) => setBroadcastBody(event.target.value)} /></Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setBroadcastOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('owner.broadcast', { title: broadcastTitle, body: broadcastBody }).then((message) => message && setBroadcastOpen(false))}>Kirim</Btn>
          </div>
        </div>
      </Modal>

      <Panel title="Ringkasan payroll" subtitle="Dikelola HRD · total net bulan ini" className="border-gold/25">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-serif text-xl text-gold">{money(board.totals.payrollNet)}</p>
          <div className="flex flex-wrap gap-2 text-[0.62rem] text-muted-foreground">
            <Pill tone="lilac">{board.totals.employees} karyawan</Pill>
            <Pill tone="gold">{board.payslips.filter((row) => row.status === 'draft').length} slip draft</Pill>
            <Pill tone="matcha">{board.payslips.filter((row) => row.status === 'final').length} final</Pill>
          </div>
          <Btn variant="outline" onClick={() => setTab('overview')}><Building2Icon className="size-3.5" /> Kembali ke overview</Btn>
        </div>
      </Panel>
    </div>
  );
}
