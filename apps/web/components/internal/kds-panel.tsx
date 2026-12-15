'use client';

import { useEffect, useState } from 'react';
import { AlarmClockIcon, CheckCheckIcon, ExpandIcon, RefreshCwIcon, RotateCcwIcon, SoupIcon, UndoIcon } from 'lucide-react';
import { menus } from '@kizuna/shared';
import { useOutletOps } from './ops-context';
import { Btn, Empty, Field, Modal, Panel, Pill, SelectInput, Stat, TextArea, TextInput } from './kit';
import { cn } from '@/lib/utils';
import type { Ticket } from './types';
import { ChefPrepAndTime, ChefRecipeOnTicket, ChefTempLog, ChefWaste } from './stock-extras';

function ageMinutes(createdAt: string) {
  return Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 60_000));
}

const STATIONS = ['Semua', 'Ramen', 'Sushi', 'Grill', 'Fryer', 'Pastry', 'Bar'];

export function KdsPanel() {
  const { board, error, reload, act } = useOutletOps();
  const [station, setStation] = useState('Semua');
  const [now, setNow] = useState(Date.now());
  const [soldOpen, setSoldOpen] = useState(false);
  const [soldQuery, setSoldQuery] = useState('');
  const [handover, setHandover] = useState('');
  const [stockOpen, setStockOpen] = useState(false);
  const [stockItem, setStockItem] = useState('');
  const [stockQty, setStockQty] = useState(1);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (board) setHandover(board.kds.handover);
  }, [board]);

  const _ticketList = (board?.kds.tickets ?? []).filter((ticket) => station === 'Semua' || ticket.station === station);
  const _rank: Record<Ticket['status'], number> = { queued: 0, cooking: 1, ready: 2, served: 3 };
  const tickets = _ticketList.slice().sort((a, b) => _rank[a.status] - _rank[b.status] || a.createdAt.localeCompare(b.createdAt));

  if (!board) {
    if (error) {
      return (
        <div className="space-y-3">
          <Empty title="Gagal memuat Kitchen Display" body={error} />
          <div className="flex justify-center">
            <Btn variant="gold" onClick={() => void reload()}>Coba lagi</Btn>
          </div>
        </div>
      );
    }
    return <Empty title="Memuat Kitchen Display…" />;
  }

  const active = board.kds.tickets.filter((ticket) => ticket.status !== 'served');
  const ready = board.kds.tickets.filter((ticket) => ticket.status === 'ready');
  const avgAge = active.length ? Math.round(active.reduce((sum, ticket) => sum + ageMinutes(ticket.createdAt), 0) / active.length) : 0;

  function ticketTone(minutes: number) {
    if (minutes >= 15) return 'border-vermilion/60 bg-vermilion/10';
    if (minutes >= 8) return 'border-gold/50 bg-gold/[0.06]';
    return 'border-matcha/30 bg-matcha/[0.04]';
  }

  function enterFullscreen() {
    if (!document.fullscreenElement) void document.documentElement.requestFullscreen?.();
    else void document.exitFullscreen?.();
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Tiket aktif" value={active.length} note={`${active.filter((row) => row.status === 'queued').length} belum diklaim`} tone="gold" />
        <Stat label="Siap diantar" value={ready.length} note="Waiter sudah dinotifikasi" tone="matcha" />
        <Stat label="Rata-rata umur tiket" value={`${avgAge} mnt`} note="SLA dapur 12 menit" tone={avgAge > 12 ? 'danger' : 'default'} />
        <Stat label="Menu habis" value={board.kds.soldOut.length} note="Nonaktif di POS & online" />
      </div>

      <Panel
        title="Kitchen Display"
        subtitle="Ketuk tiket untuk klaim, lalu tandai item siap satu per satu."
        actions={
          <>
            <Btn variant="outline" onClick={() => setSoldOpen(true)}>
              <SoupIcon className="size-3.5" /> Menu habis
            </Btn>
            <Btn variant="outline" onClick={enterFullscreen}>
              <ExpandIcon className="size-3.5" /> Layar penuh
            </Btn>
            <Btn variant="ghost" onClick={() => window.location.reload()}>
              <RefreshCwIcon className="size-3.5" /> Muat ulang
            </Btn>
          </>
        }
      >
        <div className="flex gap-1 overflow-x-auto pb-3">
          {STATIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStation(item)}
              className={cn('shrink-0 rounded-full border px-3 py-1.5 text-[0.62rem] font-semibold', station === item ? 'border-gold/55 bg-gold/12 text-gold' : 'border-foreground/10 text-muted-foreground')}
            >
              {item}
              {item !== 'Semua' && <span className="ml-1 opacity-60">{board.kds.tickets.filter((ticket) => ticket.station === item).length}</span>}
            </button>
          ))}
        </div>

        {tickets.length === 0 ? (
          <Empty title="Tidak ada tiket di stasiun ini" body="Tiket baru muncul otomatis saat waiter mengirim pesanan." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {tickets.map((ticket) => {
              const minutes = Math.floor((now - new Date(ticket.createdAt).getTime()) / 60_000);
              return (
                <article key={ticket.id} className={cn('rounded-2xl border p-3 transition-colors', ticketTone(minutes), ticket.status === 'served' && 'opacity-50')}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-serif text-base">{ticket.table}</p>
                      <p className="text-[0.58rem] tracking-[0.08em] text-muted-foreground">{ticket.id} · {ticket.station}</p>
                    </div>
                    <div className="text-right">
                      <Pill tone={ticket.status === 'ready' ? 'matcha' : ticket.status === 'served' ? 'muted' : ticket.status === 'cooking' ? 'gold' : 'danger'}>{ticket.status}</Pill>
                      <p className={cn('mt-1 flex items-center justify-end gap-1 text-[0.62rem]', minutes >= 15 ? 'text-vermilion' : minutes >= 8 ? 'text-gold' : 'text-matcha')}>
                        <AlarmClockIcon className="size-3" /> {minutes} mnt
                      </p>
                    </div>
                  </div>
                  <ul className="mt-2 space-y-1 border-y border-foreground/10 py-2">
                    {ticket.items.map((item) => (
                      <li key={item.lineId} className="flex items-start justify-between gap-2 text-[0.72rem]">
                        <button type="button" onClick={() => void act('kds.itemReady', { ticketId: ticket.id, lineId: item.lineId, ready: !item.ready })} className="flex items-start gap-1.5 text-left">
                          <span className={cn('mt-0.5 grid size-3.5 shrink-0 place-items-center rounded border', item.ready ? 'border-matcha bg-matcha text-brand-black' : 'border-foreground/25')}>
                            {item.ready && <CheckCheckIcon className="size-2.5" />}
                          </span>
                          <span>
                            <span className={cn(item.ready && 'line-through opacity-60')}>{item.qty}× {item.name}</span>
                            {item.note && <span className="block text-[0.6rem] text-gold">{item.note}</span>}
                            {item.allergy && <Pill tone="danger" className="mt-0.5">Alergi</Pill>}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {!ticket.cook ? (
                      <Btn variant="outline" onClick={() => void act('kds.claim', { ticketId: ticket.id })}>
                        Klaim
                      </Btn>
                    ) : (
                      <Pill tone="muted">Cook: {ticket.cook}</Pill>
                    )}
                    <Btn variant="gold" onClick={() => void act('kds.ready', { ticketId: ticket.id })} disabled={ticket.status === 'ready' || ticket.status === 'served'}>
                      Siap
                    </Btn>
                    {ticket.status === 'ready' && (
                      <Btn variant="matcha" onClick={() => void act('kds.served', { ticketId: ticket.id })}>
                        Terantar
                      </Btn>
                    )}
                    <Btn variant="ghost" onClick={() => void act('kds.recall', { ticketId: ticket.id })} title="Tarik kembali tiket">
                      <UndoIcon className="size-3" /> Recall
                    </Btn>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Panel title="Prep list pagi" subtitle="Persiapan bahan dari forecast penjualan" actions={<Btn variant="outline" onClick={() => setStockOpen(true)}>Request bahan</Btn>}>
          <ul className="space-y-1.5">
            {board.kds.prep.map((item) => (
              <li key={item.label}>
                <button type="button" onClick={() => void act('kds.prepToggle', { label: item.label })} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[0.74rem] hover:bg-foreground/5">
                  <span className={cn('grid size-4 shrink-0 place-items-center rounded border', item.done ? 'border-matcha bg-matcha text-brand-black' : 'border-foreground/25')}>{item.done && <CheckCheckIcon className="size-3" />}</span>
                  <span className={cn(item.done && 'line-through opacity-60')}>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-foreground/10 pt-3">
            <Field label="Serah terima shift dapur" hint="Catatan ini masuk logbook outlet.">
              <TextArea value={handover} onChange={(event) => setHandover(event.target.value)} placeholder="Stok ayam tinggal 6 kg, chiller 2 sudah dilaporkan…" />
            </Field>
            <Btn className="mt-2" variant="outline" onClick={() => void act('kds.handover', { note: handover })}>
              Simpan catatan
            </Btn>
          </div>
        </Panel>

        <Panel title="Ketersediaan menu" subtitle="Tandai habis agar POS & online langsung menutup item">
          <ul className="max-h-72 space-y-1 overflow-y-auto pr-1">
            {menus.slice(0, 12).map((menu) => {
              const isSoldOut = board.kds.soldOut.includes(menu.id);
              return (
                <li key={menu.id} className="flex items-center justify-between gap-2 border-b border-foreground/[0.06] py-1.5 text-[0.7rem]">
                  <span className="min-w-0 truncate">{menu.name.id}</span>
                  <Btn variant={isSoldOut ? 'danger' : 'outline'} size="xs" onClick={() => void act('kds.soldOut', { menuId: menu.id, soldOut: !isSoldOut })}>
                    {isSoldOut ? 'Habis' : 'Tersedia'}
                  </Btn>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-[0.62rem] text-muted-foreground">Total 19 menu · {board.kds.soldOut.length} ditandai habis.</p>
        </Panel>
      </div>

      <Modal open={soldOpen} onClose={() => setSoldOpen(false)} title="Tandai menu habis" wide>
        <TextInput value={soldQuery} onChange={(event) => setSoldQuery(event.target.value)} placeholder="Cari menu…" />
        <div className="mt-3 grid max-h-72 gap-2 overflow-y-auto sm:grid-cols-2">
          {menus
            .filter((menu) => menu.name.id.toLowerCase().includes(soldQuery.toLowerCase()))
            .map((menu) => {
              const isSoldOut = board.kds.soldOut.includes(menu.id);
              return (
                <div key={menu.id} className="flex items-center justify-between gap-2 rounded-xl border border-foreground/10 px-3 py-2 text-[0.72rem]">
                  <span className="min-w-0 truncate">{menu.name.id}</span>
                  <Btn size="xs" variant={isSoldOut ? 'danger' : 'matcha'} onClick={() => void act('kds.soldOut', { menuId: menu.id, soldOut: !isSoldOut })}>
                    {isSoldOut ? 'Aktifkan' : 'Habiskan'}
                  </Btn>
                </div>
              );
            })}
        </div>
      </Modal>

      <Modal open={stockOpen} onClose={() => setStockOpen(false)} title="Request bahan ke inventory">
        <div className="space-y-3">
          <Field label="Bahan">
            <SelectInput value={stockItem} onChange={(event) => setStockItem(event.target.value)}>
              <option value="">Pilih bahan…</option>
              {board.inventory.ingredients.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name} · sisa {item.qty} {item.unit}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Jumlah">
            <TextInput type="number" min={1} value={stockQty} onChange={(event) => setStockQty(Number(event.target.value))} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setStockOpen(false)}>
              Batal
            </Btn>
            <Btn
              variant="gold"
              disabled={!stockItem}
              onClick={() => {
                void act('kds.requestStock', { ingredient: stockItem, qty: stockQty }).then((message) => {
                  if (message) setStockOpen(false);
                });
              }}
            >
              Kirim request
            </Btn>
          </div>
        </div>
      </Modal>

      <Panel title="Riwayat tiket" subtitle="Termasuk tiket yang sudah terantar">
        <div className="flex flex-wrap gap-2">
          {board.kds.tickets.slice(0, 8).map((ticket) => (
            <div key={ticket.id} className="rounded-lg border border-foreground/10 px-2.5 py-1.5 text-[0.64rem]">
              {ticket.table} · {ticket.station} · {ticket.status} · {ageMinutes(ticket.createdAt)} mnt
            </div>
          ))}
        </div>
        <p className="mt-2 flex items-center gap-1 text-[0.62rem] text-muted-foreground">
          <RotateCcwIcon className="size-3" /> Recall tersedia pada setiap tiket aktif.
        </p>
      </Panel>

      <ChefRecipeOnTicket />
      <ChefPrepAndTime />
      <ChefTempLog />
      <ChefWaste />
    </div>
  );
}
